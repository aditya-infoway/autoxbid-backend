import { Request, Response, NextFunction } from "express";
import multer from "multer";
import ExcelJS from "exceljs";
import db from "../../../models";
import {
  successResponse,
  requiredmessage,
  errorResponse,
} from "../../../helper/index";
import { Op } from "sequelize";
import {
  AUCTION_IMPORT_COLUMNS,
  MAX_IMPORT_ROWS,
  SAMPLE_PREFIX,
  getSampleValues,
} from "./auctionImportConfig";

// ---------- upload (memory, .xlsx only) ----------
const excelUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (/\.xlsx$/i.test(file.originalname)) cb(null, true);
    else cb(new Error("Only .xlsx files are allowed."));
  },
});

export const uploadExcel = (req: Request, res: Response, next: NextFunction) =>
  excelUpload.single("file")(req, res, (err: any) => {
    if (err) return res.json({ success: false, message: err.message });
    next();
  });

const getCompanyIdFromToken = (req: Request): number | null => {
  const id = (req as any).company?.companyId;
  return id ? Number(id) : null;
};

// ---------- dynamic lookups ----------

interface CatalogRow {
  category: string;
  brand: string;
  model: string;
  years: number[];
}

const getCatalog = async (companyId: number): Promise<CatalogRow[]> => {
  const companyFilter = { [Op.or]: [{ companyId }, { companyId: null }] };

  const [categories, brands, models, yearRows] = await Promise.all([
    db.category.findAll({
      where: { companyId, delete: 0, status: "active" },
      attributes: ["categoryId", "categoryName"],
      raw: true,
    }),
    db.brand.findAll({
      where: { ...companyFilter, delete: 0, status: "active" },
      attributes: ["brandId", "brandName", "categoryId"],
      raw: true,
    }),
    db.model.findAll({
      where: { ...companyFilter, delete: 0, status: "active" },
      attributes: ["modelId", "modelName", "brandId"],
      raw: true,
    }),
    db.year.findAll({
      where: { ...companyFilter, delete: 0, status: "active" },
      attributes: ["modelId", "year"],
      raw: true,
    }),
  ]);

  const categoryById = new Map<number, string>(
    categories.map((c: any) => [c.categoryId, String(c.categoryName).trim()]),
  );
  const brandById = new Map<number, { name: string; category: string }>();
  brands.forEach((b: any) => {
    const category = categoryById.get(b.categoryId);
    if (category)
      brandById.set(b.brandId, { name: String(b.brandName).trim(), category });
  });

  const yearsByModel = new Map<number, Set<number>>();
  (yearRows as any[]).forEach((y) => {
    const n = Number(y.year);
    if (!Number.isFinite(n)) return;
    if (!yearsByModel.has(y.modelId)) yearsByModel.set(y.modelId, new Set());
    yearsByModel.get(y.modelId)!.add(n);
  });

  const byKey = new Map<string, CatalogRow>();
  models.forEach((m: any) => {
    const brand = brandById.get(m.brandId);
    if (!brand) return;
    const model = String(m.modelName).trim();
    const key = `${brand.category}|${brand.name}|${model}`.toLowerCase();
    let row = byKey.get(key);
    if (!row) {
      row = { category: brand.category, brand: brand.name, model, years: [] };
      byKey.set(key, row);
    }
    const target = row;
    yearsByModel.get(m.modelId)?.forEach((y) => {
      if (!target.years.includes(y)) target.years.push(y);
    });
  });
  return Array.from(byKey.values()).map((r) => ({
    ...r,
    years: r.years.sort((a, b) => b - a),
  }));
};

const getLookups = async (companyId: number) => {
  const sellerRows: any[] = await db.seller.findAll({
    where: { companyId, delete: 0 },
    attributes: ["sellerId", "companyName"],
    raw: true,
  });
  const sellers = sellerRows.map((s) => ({
    sellerId: Number(s.sellerId),
    name: String(s.companyName ?? "").trim(),
  }));
  const catalog = (await getCatalog(companyId)).sort(
    (a, b) =>
      a.category.localeCompare(b.category) ||
      a.brand.localeCompare(b.brand) ||
      a.model.localeCompare(b.model),
  );
  return { sellers, catalog };
};

const uniq = (arr: string[]) => Array.from(new Set(arr));

// ---------- TEMPLATE DOWNLOAD ----------
export const downloadImportTemplate = async (req: Request, res: Response) => {
  try {
    const companyId = getCompanyIdFromToken(req);
    if (!companyId) return requiredmessage(res, "Unauthorized.");

    const { sellers, catalog } = await getLookups(companyId);

    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet("Auctions", {
      views: [{ state: "frozen", ySplit: 1 }],
    });
    const help = wb.addWorksheet("Instructions");
    const lists = wb.addWorksheet("Lists", { state: "veryHidden" });

    // write one list per column on the hidden sheet
    let listCol = 0;
    const writeColumn = (values: (string | number)[]) => {
      listCol += 1;
      values.forEach((v, i) => (lists.getCell(i + 1, listCol).value = v));
      const letter = lists.getColumn(listCol).letter;
      const count = Math.max(values.length, 1);
      return { letter, range: `Lists!$${letter}$1:$${letter}$${count}` };
    };

    const listRefs: Record<string, { letter: string; range: string }> = {};
    for (const col of AUCTION_IMPORT_COLUMNS) {
      if (col.kind === "list") listRefs[col.key] = writeColumn(col.list || []);
    }
    const sellerRef = writeColumn(uniq(sellers.map((s) => s.name)));
    const categoryRef = writeColumn(uniq(catalog.map((c) => c.category)));

    const pairs = uniq(catalog.map((c) => `${c.category}|${c.brand}`)).map(
      (k) => k.split("|"),
    );
    const pairCat = writeColumn(pairs.map((p) => p[0]));
    const pairBrand = writeColumn(pairs.map((p) => p[1]));

    const tripleKey = writeColumn(
      catalog.map((c) => `${c.category}|${c.brand}`),
    );
    const tripleModel = writeColumn(catalog.map((c) => c.model));

    const yearPairs = catalog.flatMap((c) =>
      c.years.map((y) => ({
        key: `${c.category}|${c.brand}|${c.model}`,
        year: y,
      })),
    );
    const yearKey = writeColumn(yearPairs.map((p) => p.key));
    writeColumn(yearPairs.map((p) => p.year));

    const letterOf = (key: string) =>
      ws.getColumn(AUCTION_IMPORT_COLUMNS.findIndex((c) => c.key === key) + 1)
        .letter;
    const catL = letterOf("category");
    const brandL = letterOf("brand");
    const modelL = letterOf("model");

    const validationFor = (col: any, r: number): any => {
      const base = {
        allowBlank: !col.required,
        showErrorMessage: true,
        errorStyle: "stop",
        errorTitle: "Invalid value",
      };
      switch (col.kind) {
        case "list":
          return {
            ...base,
            type: "list",
            formulae: [listRefs[col.key].range],
            error: "Pick a value from the list.",
          };
        case "seller":
          return {
            ...base,
            type: "list",
            formulae: [sellerRef.range],
            error: "Pick a seller from the list.",
          };
        case "category":
          return {
            ...base,
            type: "list",
            formulae: [categoryRef.range],
            error: "Pick a category from the list.",
          };
        case "brand":
          return {
            ...base,
            type: "list",
            error: "Pick a category first, then a brand from the list.",
            formulae: [
              `OFFSET(Lists!$${pairCat.letter}$1,MATCH($${catL}${r},${pairCat.range},0)-1,1,COUNTIF(${pairCat.range},$${catL}${r}),1)`,
            ],
          };
        case "model":
          return {
            ...base,
            type: "list",
            error: "Pick a brand first, then a model from the list.",
            formulae: [
              `OFFSET(Lists!$${tripleKey.letter}$1,MATCH($${catL}${r}&"|"&$${brandL}${r},${tripleKey.range},0)-1,1,COUNTIF(${tripleKey.range},$${catL}${r}&"|"&$${brandL}${r}),1)`,
            ],
          };
        case "year": {
          const k = `$${catL}${r}&"|"&$${brandL}${r}&"|"&$${modelL}${r}`;
          return {
            ...base,
            type: "list",
            error:
              "Pick Category, Brand and Model first, then a year from the list.",
            formulae: [
              `OFFSET(Lists!$${yearKey.letter}$1,MATCH(${k},${yearKey.range},0)-1,1,COUNTIF(${yearKey.range},${k}),1)`,
            ],
          };
        }
        case "money":
          return {
            ...base,
            type: "decimal",
            operator: "greaterThanOrEqual",
            formulae: [0],
            error: "Enter a number.",
          };
        case "intText":
          return {
            ...base,
            type: "whole",
            operator: "greaterThanOrEqual",
            formulae: [0],
            error: "Enter a whole number.",
          };
        case "date":
        case "datetime":
          return {
            ...base,
            type: "date",
            operator: "greaterThan",
            formulae: [new Date(Date.UTC(2000, 0, 1))],
            error: "Enter a valid date.",
          };
        case "text":
          return col.max
            ? {
                ...base,
                type: "textLength",
                operator: "lessThanOrEqual",
                formulae: [col.max],
                error: `Max ${col.max} characters.`,
              }
            : undefined;
        default:
          return undefined;
      }
    };

    AUCTION_IMPORT_COLUMNS.forEach((col, idx) => {
      const c = ws.getColumn(idx + 1);
      c.width = col.width ?? 18;
      if (col.kind === "date") c.numFmt = "dd-mm-yyyy";
      if (col.kind === "datetime") c.numFmt = "dd-mm-yyyy hh:mm";
      if (col.kind === "time") c.numFmt = "hh:mm";

      const head = ws.getCell(1, idx + 1);
      head.value = col.required ? `${col.header} *` : col.header;
      head.font = { bold: true };
      head.alignment = {
        vertical: "middle",
        horizontal: "center",
        wrapText: true,
      };

      for (let r = 2; r <= MAX_IMPORT_ROWS + 1; r++) {
        const dv = validationFor(col, r);
        if (dv) ws.getCell(r, idx + 1).dataValidation = dv;
      }
    });
    ws.getRow(1).height = 30;

    const withYears = catalog.filter((c) => c.years.length);
    const picks = [
      withYears[0] ?? catalog[0],
      withYears[1] ?? withYears[0] ?? catalog[0],
    ];
    getSampleValues().forEach((sample, i) => {
      const row: Record<string, any> = {
        ...sample,
        seller: sellers[i]?.name ?? sellers[0]?.name,
        category: picks[i]?.category,
        brand: picks[i]?.brand,
        model: picks[i]?.model,
        year: picks[i]?.years[0],
      };
      AUCTION_IMPORT_COLUMNS.forEach((col, idx) => {
        const v = row[col.key];
        if (v === undefined || v === null) return;
        const cell = ws.getCell(i + 2, idx + 1);
        cell.value = v;
        if (col.kind === "date") cell.numFmt = "dd-mm-yyyy";
        if (col.kind === "datetime") cell.numFmt = "dd-mm-yyyy hh:mm";
        if (col.kind === "time") cell.numFmt = "hh:mm";
      });
    });

    [
      "How to fill this template",
      "1. Fill one auction per row on the 'Auctions' sheet. Columns with * in the header are required.",
      "2. Rows 2 and 3 are SAMPLE rows (Registration No. starts with SAMPLE-). They are ignored on import. Replace or delete them.",
      "3. Use the dropdowns for Seller, Category, Brand, Model, Year and the other list columns. Brand depends on Category, Model on Brand, and Year on Model.",
      "4. Dates: dd-mm-yyyy. Auction Start / End: dd-mm-yyyy hh:mm (24-hour). Inspection From / To: hh:mm.",
      "5. Auction Start must be in the future. Auction End must be after Auction Start.",
      "6. Do not rename, delete or reorder the header row.",
      `7. Maximum ${MAX_IMPORT_ROWS} rows. If any row has an error, the whole file is rejected, nothing is imported, and an error file is downloaded showing what to fix.`,
      "8. Images and documents are not part of the import. Add them later by editing each auction.",
    ].forEach((line, i) => {
      help.getCell(i + 1, 1).value = line;
      if (i === 0) help.getCell(1, 1).font = { bold: true, size: 14 };
    });
    help.getColumn(1).width = 120;

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="auction-import-template.xlsx"',
    );
    await wb.xlsx.write(res);
    res.end();
  } catch (error) {
    return errorResponse(res, "Failed to generate template", error);
  }
};

// ---------- helpers for reading ----------
const pad = (n: number) => String(n).padStart(2, "0");
const norm = (s: string) => s.trim().toLowerCase();

const cellValue = (v: any): any => {
  if (v === null || v === undefined) return null;
  if (v instanceof Date) return v;
  if (typeof v === "object") {
    if ("result" in v) return cellValue(v.result);
    if ("richText" in v) return v.richText.map((t: any) => t.text).join("");
    if ("text" in v) return v.text;
    if ("error" in v) return null;
  }
  return v;
};

// Excel dates come back as UTC-of-the-typed-value; rebuild as a local Date
const toLocalDate = (v: any): Date | null => {
  if (v instanceof Date && !isNaN(v.getTime()))
    return new Date(
      v.getUTCFullYear(),
      v.getUTCMonth(),
      v.getUTCDate(),
      v.getUTCHours(),
      v.getUTCMinutes(),
    );
  if (typeof v === "number")
    return toLocalDate(new Date(Math.round((v - 25569) * 86400000)));
  if (typeof v === "string") {
    const m = v.match(
      /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})(?:\s+(\d{1,2}):(\d{2}))?$/,
    );
    if (m) {
      const d = new Date(+m[3], +m[2] - 1, +m[1], +(m[4] ?? 0), +(m[5] ?? 0));
      if (d.getMonth() === +m[2] - 1) return d;
    }
  }
  return null;
};

const toTime = (v: any): string | null => {
  if (v instanceof Date && !isNaN(v.getTime()))
    return `${pad(v.getUTCHours())}:${pad(v.getUTCMinutes())}`;
  if (typeof v === "number") {
    const mins = Math.round((v % 1) * 1440);
    return `${pad(Math.floor(mins / 60) % 24)}:${pad(mins % 60)}`;
  }
  if (typeof v === "string") {
    const m = v.match(/^(\d{1,2}):(\d{2})$/);
    if (m && +m[1] < 24 && +m[2] < 60) return `${pad(+m[1])}:${m[2]}`;
  }
  return null;
};

const toNumber = (v: any): number | null => {
  const n = typeof v === "number" ? v : Number(String(v).replace(/,/g, ""));
  return Number.isFinite(n) ? n : null;
};

interface RowIssue {
  cols: string[];
  message: string;
  fix: string;
}

const DROPDOWN_KINDS = ["seller", "category", "brand", "model", "year", "list"];
const ERR_FILL: ExcelJS.Fill = {
  type: "pattern",
  pattern: "solid",
  fgColor: { argb: "FFFFC7CE" },
};
const NO_FILL: ExcelJS.Fill = { type: "pattern", pattern: "none" };

// Marks the uploaded workbook itself, so dropdowns and data stay intact for the re-upload
const buildErrorFile = async (
  wb: ExcelJS.Workbook,
  ws: ExcelJS.Worksheet,
  colIndex: Record<string, number>,
  issuesByRow: Map<number, RowIssue[]>,
): Promise<string> => {
  const lastCol = Math.max(
    ...AUCTION_IMPORT_COLUMNS.map((c) => colIndex[c.header.toLowerCase()]),
  );
  const errCol = colIndex["error"] ?? lastCol + 1;
  const fixCol = colIndex["how to fix"] ?? lastCol + 2;

  // clear highlights / messages left over from an earlier error file
  ws.eachRow((row, r) => {
    if (r === 1) return;
    row.eachCell({ includeEmpty: true }, (c) => {
      if (c.fill) c.fill = NO_FILL;
    });
    row.getCell(errCol).value = null;
    row.getCell(fixCol).value = null;
  });

  const head = ws.getRow(1);
  [
    { n: errCol, title: "Error", width: 50 },
    { n: fixCol, title: "How to fix", width: 60 },
  ].forEach(({ n, title, width }) => {
    const cell = head.getCell(n);
    cell.value = title;
    cell.font = { bold: true };
    cell.alignment = { vertical: "middle", horizontal: "center" };
    ws.getColumn(n).width = width;
  });

  issuesByRow.forEach((issues, r) => {
    const row = ws.getRow(r);
    issues.forEach((i) =>
      i.cols.forEach((key) => {
        const col = AUCTION_IMPORT_COLUMNS.find((c) => c.key === key);
        if (col)
          row.getCell(colIndex[col.header.toLowerCase()]).fill = ERR_FILL;
      }),
    );
    const join = (pick: (i: RowIssue) => string) =>
      issues
        .map((i, n) => (issues.length > 1 ? `${n + 1}. ${pick(i)}` : pick(i)))
        .join("\n");
    [
      { n: errCol, text: join((i) => i.message) },
      { n: fixCol, text: join((i) => i.fix) },
    ].forEach(({ n, text }) => {
      const cell = row.getCell(n);
      cell.value = text;
      cell.fill = ERR_FILL;
      cell.alignment = { wrapText: true, vertical: "top" };
    });
  });

  return Buffer.from((await wb.xlsx.writeBuffer()) as any).toString("base64");
};

const reject = (
  res: Response,
  message: string,
  total = 0,
  errors: { row: number; message: string }[] = [],
  errorFile?: string,
) =>
  res.json({
    success: false,
    message,
    data: {
      total,
      success: 0,
      failed: errors.length,
      errors: errors.slice(0, 200),
      ...(errorFile
        ? { errorFile, errorFileName: "auction-import-errors.xlsx" }
        : {}),
    },
  });

// ---------- BULK IMPORT ----------
export const importAuctions = async (req: Request, res: Response) => {
  try {
    const companyId = getCompanyIdFromToken(req);
    if (!companyId) return requiredmessage(res, "Unauthorized.");
    if (!req.file) return requiredmessage(res, "Please upload an Excel file.");

    // 1. read the sheet
    const wb = new ExcelJS.Workbook();
    try {
      await wb.xlsx.load(req.file.buffer as any);
    } catch {
      return reject(
        res,
        "The file could not be read. Please use the downloaded template (.xlsx).",
      );
    }
    const ws = wb.getWorksheet("Auctions");
    if (!ws)
      return reject(
        res,
        "Sheet 'Auctions' not found. Please download a fresh template.",
      );

    const colIndex: Record<string, number> = {};
    ws.getRow(1).eachCell((cell, n) => {
      const h = String(cellValue(cell.value) ?? "")
        .replace(/\s*\*$/, "")
        .trim()
        .toLowerCase();
      if (h) colIndex[h] = n;
    });
    const missing = AUCTION_IMPORT_COLUMNS.filter(
      (c) => !colIndex[c.header.toLowerCase()],
    );
    if (missing.length)
      return reject(
        res,
        `Template is outdated. Missing columns: ${missing.map((m) => m.header).join(", ")}. Please download a fresh template.`,
      );

    const rows: { rowNumber: number; values: Record<string, any> }[] = [];
    for (let r = 2; r <= ws.rowCount; r++) {
      const row = ws.getRow(r);
      const values: Record<string, any> = {};
      let hasData = false;
      for (const col of AUCTION_IMPORT_COLUMNS) {
        let v = cellValue(
          row.getCell(colIndex[col.header.toLowerCase()]).value,
        );
        if (typeof v === "string") v = v.trim();
        if (v === "") v = null;
        if (v !== null) hasData = true;
        values[col.key] = v;
      }
      const isSample = String(values.registrationNo ?? "")
        .toUpperCase()
        .startsWith(SAMPLE_PREFIX);
      if (hasData && !isSample) rows.push({ rowNumber: r, values });
    }
    if (rows.length === 0) return reject(res, "The file has no data rows.");
    if (rows.length > MAX_IMPORT_ROWS)
      return reject(
        res,
        `Maximum ${MAX_IMPORT_ROWS} rows allowed per import.`,
        rows.length,
      );

    // 2. lookups
    const { sellers, catalog } = await getLookups(companyId);
    const sellerMap = new Map<string, { sellerId: number }[]>();
    sellers.forEach((s) =>
      sellerMap.set(norm(s.name), [...(sellerMap.get(norm(s.name)) || []), s]),
    );

    const catMap = new Map<
      string,
      {
        name: string;
        brands: Map<
          string,
          {
            name: string;
            models: Map<string, { name: string; years: Set<number> }>;
          }
        >;
      }
    >();
    catalog.forEach((c) => {
      if (!catMap.has(norm(c.category)))
        catMap.set(norm(c.category), { name: c.category, brands: new Map() });
      const cat = catMap.get(norm(c.category))!;
      if (!cat.brands.has(norm(c.brand)))
        cat.brands.set(norm(c.brand), { name: c.brand, models: new Map() });
      cat.brands
        .get(norm(c.brand))!
        .models.set(norm(c.model), { name: c.model, years: new Set(c.years) });
    });

    const regKey = (s: string) => s.replace(/\s+/g, "").toUpperCase();
    const existingRegs = new Set(
      (
        (await db.auction.findAll({
          where: { companyId, delete: 0 },
          attributes: ["registrationNo"],
          raw: true,
        })) as any[]
      ).map((a) => regKey(String(a.registrationNo ?? ""))),
    );
    const seenRegs = new Map<string, number>();
    // 3. validate every row (all-or-nothing)
    const errors: { row: number; message: string }[] = [];
    const issuesByRow = new Map<number, RowIssue[]>();
    const valid: Record<string, any>[] = [];

    for (const { rowNumber, values } of rows) {
      const issues: RowIssue[] = [];
      const bad = (cols: string | string[], message: string, fix: string) =>
        issues.push({ cols: ([] as string[]).concat(cols), message, fix });
      const out: Record<string, any> = {};
      const dates: Record<string, Date> = {};
      let catEntry: any = null;
      let brandEntry: any = null;
      let modelEntry: any = null;

      for (const col of AUCTION_IMPORT_COLUMNS) {
        const raw = values[col.key];
        if (raw === null) {
          if (col.required)
            bad(
              col.key,
              `${col.header} is required`,
              DROPDOWN_KINDS.includes(col.kind)
                ? "Select a value from the dropdown."
                : "Enter a value in this cell.",
            );
          continue;
        }
        const text = String(raw);
        switch (col.kind) {
          case "seller": {
            const found = sellerMap.get(norm(text));
            if (!found)
              bad(
                col.key,
                `Seller "${text}" not found`,
                "Select the seller from the dropdown. The name must match exactly.",
              );
            else if (found.length > 1)
              bad(
                col.key,
                `Seller "${text}" matches more than one seller`,
                "Two sellers share this name. Rename one in Seller Master, then try again.",
              );
            else out.sellerId = found[0].sellerId;
            break;
          }
          case "category":
            catEntry = catMap.get(norm(text));
            if (!catEntry)
              bad(
                col.key,
                `Category "${text}" not found`,
                "Select a category from the dropdown.",
              );
            else out.category = catEntry.name;
            break;
          case "brand":
            if (catEntry) {
              brandEntry = catEntry.brands.get(norm(text));
              if (!brandEntry)
                bad(
                  col.key,
                  `Brand "${text}" not found under ${catEntry.name}`,
                  "Select the Category first, then pick a brand from the dropdown.",
                );
              else out.brand = brandEntry.name;
            }
            break;
          case "model":
            if (brandEntry) {
              modelEntry = brandEntry.models.get(norm(text));
              if (!modelEntry)
                bad(
                  col.key,
                  `Model "${text}" not found under ${brandEntry.name}`,
                  "Select the Brand first, then pick a model from the dropdown.",
                );
              else out.model = modelEntry.name;
            }
            break;
          case "year":
            if (modelEntry) {
              const y = toNumber(raw);
              if (y === null || !modelEntry.years.has(y)) {
                const avail = Array.from(modelEntry.years as Set<number>).sort(
                  (a, b) => b - a,
                );
                bad(
                  col.key,
                  `Year "${text}" is not available for ${modelEntry.name}`,
                  avail.length
                    ? `Select one of: ${avail.join(", ")}.`
                    : "No years are set up for this model. Add them in Year Master first.",
                );
              } else out.year = String(y);
            }
            break;
          case "list": {
            // Excel turns a picked "18%" into the number 0.18
            const asPercent =
              typeof raw === "number"
                ? `${Math.round(raw * 10000) / 100}%`
                : "";
            const match = (col.list || []).find(
              (x) => norm(x) === norm(text) || (asPercent && x === asPercent),
            );
            if (!match)
              bad(
                col.key,
                `${col.header} "${text}" is not a valid option`,
                `Select one of: ${(col.list || []).join(", ")}.`,
              );
            else out[col.key] = match;
            break;
          }
          case "text":
            if (col.max && text.length > col.max)
              bad(
                col.key,
                `${col.header} is longer than ${col.max} characters`,
                `Shorten it to ${col.max} characters or less (now ${text.length}).`,
              );
            else if (col.pattern && !col.pattern.test(text))
              bad(col.key, `${col.header} is not valid`, `Use ${col.hint}.`);
            else out[col.key] = text;
            break;
          case "money": {
            const n = toNumber(raw);
            if (n === null || n < 0)
              bad(
                col.key,
                `${col.header} must be a valid number`,
                "Enter a number such as 250000 (no letters or symbols).",
              );
            else if (
              (col.key === "startingBid" || col.key === "bidIncrement") &&
              n <= 0
            )
              bad(
                col.key,
                `${col.header} must be greater than 0`,
                "Enter an amount above 0.",
              );
            else if (!/^\d{1,10}(\.\d{1,2})?$/.test(String(n)))
              bad(
                col.key,
                `${col.header} allows up to 10 digits and 2 decimals`,
                "Example: 250000 or 250000.50.",
              );
            else out[col.key] = n;
            break;
          }
          case "intText": {
            const n = toNumber(raw);
            if (n === null || n < 0 || !Number.isInteger(n))
              bad(
                col.key,
                `${col.header} must be a whole number`,
                "Enter a whole number such as 45000.",
              );
            else if (col.maxDigits && String(n).length > col.maxDigits)
              bad(
                col.key,
                `${col.header} can have at most ${col.maxDigits} digits`,
                `Enter ${col.maxDigits} digits or fewer.`,
              );
            else out[col.key] = String(n);
            break;
          }
          case "date":
          case "datetime": {
            const d = toLocalDate(raw);
            if (!d)
              bad(
                col.key,
                `${col.header} is not a valid date`,
                col.kind === "date"
                  ? "Enter a date as dd-mm-yyyy, e.g. 25-12-2026."
                  : "Enter date and time as dd-mm-yyyy hh:mm, e.g. 25-12-2026 10:00.",
              );
            else {
              dates[col.key] = d;
              out[col.key] =
                col.kind === "date"
                  ? `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
                  : d;
            }
            break;
          }
          case "time": {
            const t = toTime(raw);
            if (!t)
              bad(
                col.key,
                `${col.header} must be a time like 10:30`,
                "Enter the time as hh:mm in 24-hour format, e.g. 10:30.",
              );
            else out[col.key] = t;
            break;
          }
        }
      }

      // cross-field rules
      if (dates.auctionStart && dates.auctionStart.getTime() <= Date.now())
        bad(
          "auctionStart",
          "Auction Start must be in the future",
          "Set a date and time later than now.",
        );
      if (
        dates.auctionStart &&
        dates.auctionEnd &&
        dates.auctionEnd <= dates.auctionStart
      )
        bad(
          "auctionEnd",
          "Auction End must be after Auction Start",
          "Set Auction End later than Auction Start.",
        );
      if (
        dates.inspectionStartDate &&
        dates.inspectionEndDate &&
        dates.inspectionEndDate < dates.inspectionStartDate
      )
        bad(
          "inspectionEndDate",
          "Inspection End Date cannot be before Inspection Start Date",
          "Set it on or after Inspection Start Date.",
        );

      if (
        (out.insuranceStatus === "Active" ||
          out.insuranceStatus === "Expired") &&
        values.insuranceExpiry === null
      )
        bad(
          "insuranceExpiry",
          "Insurance Expiry is required when Insurance Status is Active or Expired",
          "Enter the expiry date as dd-mm-yyyy, or set Insurance Status to No Insurance.",
        );

      if (out.inspectionAvailable === "Yes") {
        [
          ["inspectionStartDate", "Start Date"],
          ["inspectionEndDate", "End Date"],
          ["inspectionFrom", "From time"],
          ["inspectionTo", "To time"],
        ].forEach(([k, label]) => {
          if (values[k] === null)
            bad(
              k,
              `Inspection ${label} is required when Inspection Available is Yes`,
              "Fill it in, or set Inspection Available to No.",
            );
        });
      }
      if (
        out.inspectionFrom &&
        out.inspectionTo &&
        out.inspectionTo <= out.inspectionFrom
      )
        bad(
          "inspectionTo",
          "Inspection To time must be after From time",
          "Set a later To time, e.g. From 10:00, To 17:00.",
        );

      if (out.autoExtension === "Yes") {
        [
          ["extensionMinutes", "Extension Minutes"],
          ["maxExtensions", "Max Extensions"],
        ].forEach(([k, label]) => {
          if (values[k] === null)
            bad(
              k,
              `${label} is required when Auto Extension is Yes`,
              "Enter a whole number, or set Auto Extension to No.",
            );
        });
      }

      // duplicate registration numbers
      if (out.registrationNo) {
        const k = regKey(out.registrationNo);
        if (existingRegs.has(k))
          bad(
            "registrationNo",
            `Registration No. "${out.registrationNo}" already exists`,
            "Use a different Registration No. This vehicle is already in your auctions.",
          );
        else if (seenRegs.has(k))
          bad(
            "registrationNo",
            `Registration No. "${out.registrationNo}" is repeated (also in row ${seenRegs.get(k)})`,
            "Remove the duplicate row or correct the number.",
          );
        else seenRegs.set(k, rowNumber);
      }

      if (issues.length) {
        issuesByRow.set(rowNumber, issues);
        errors.push({
          row: rowNumber,
          message: issues.map((i) => i.message).join("; "),
        });
      } else valid.push(out);
    }

    if (errors.length) {
      const errorFile = await buildErrorFile(wb, ws, colIndex, issuesByRow);
      return reject(
        res,
        `Import rejected: ${errors.length} row(s) have errors. No auctions were imported. Fix them using the downloaded error file and upload again.`,
        rows.length,
        errors,
        errorFile,
      );
    }

    // 4. insert everything in one transaction
    await db.sequelize.transaction(async (t: any) => {
      const last: any = await db.auction.findOne({
        where: { companyId },
        order: [["auctionId", "DESC"]],
        transaction: t,
      });
      let next = 1;
      if (last?.auctionNo) {
        const n = parseInt(String(last.auctionNo).replace("AUC", ""), 10);
        if (!isNaN(n)) next = n + 1;
      }
      const now = new Date();
      const records = valid.map((v, i) => ({
        ...v,
        companyId,
        auctionNo: `AUC${String(next + i).padStart(4, "0")}`,
        images: {
          front: null,
          rear: null,
          left: null,
          right: null,
          odometer: null,
          engine: null,
          damage: null,
          interior: [],
        },
        documents: {
          rcBook: null,
          insurance: null,
          noc: null,
          financeAuth: null,
          inspectionReports: [],
          otherDocuments: [],
        },
        status: "upcoming",
        created: now,
        updated: now,
      }));
      await db.auction.bulkCreate(records, { transaction: t });
    });

    return successResponse(
      res,
      { total: valid.length, success: valid.length, failed: 0, errors: [] },
      `${valid.length} auction(s) imported successfully.`,
    );
  } catch (error) {
    return errorResponse(res, "Failed to import auctions", error);
  }
};
