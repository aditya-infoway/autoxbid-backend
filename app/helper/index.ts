import { Response } from "express";
import db from "../models/index";
export const successResponse = (
  res: Response,
  data: any = [],
  message: string = "success",
) => {
  return res.status(200).json({
    status: 200,
    message,
    data,
    success: true,
  });
};

export const errorResponse = (
  res: Response,
  message: string = "Something went wrong",
  error: any = {},
) => {
  return res.status(400).json({
    status: 400,
    message,
    error,
    success: false,
  });
};

export const validateData = (data: any): boolean => {
  return data === null || data === undefined || data === "";
};

export const generateCode = (userId: number, prefix: string): string => {
  const code = userId.toString().padStart(7, "0");
  return prefix + code;
};
type Row = Record<string, any>;

// validation/duplicate type errors ke liye (HTTP 400 + message)
export const requiredmessage = (res: Response, message: string) => {
  return res.status(400).json({
    status: 400,
    message,
    success: false,
  });
};

// generic create: saveModel("company", payload)
export const saveModel = async (
  tableName: string,
  payload: Row,
): Promise<Row> => {
  const model = (db as any)[tableName];
  const data = await model.create(payload);
  return data.dataValues;
};

// generic select: selectWithJoins("company", [], { delete: 0 }, ["companyId"])
export const selectWithJoins = async (
  tableName: string,
  _joinTables: any[] = [],
  whereClause: Row = {},
  attributes: string[] = [],
  order: [string, string][] = [],
  limit: number | null = null,
): Promise<Row[]> => {
  const model = (db as any)[tableName];

  const options: Row = {
    where: whereClause,
    attributes: attributes.length ? attributes : undefined,
    order: order.length ? order : undefined,
    raw: true,
  };

  if (limit != null) {
    options.limit = limit;
  }

  return await model.findAll(options);
};

// ---------- Upload URL ----------

const UPLOAD_URL = `${(
  process.env.BASE_URL || `http://localhost:${process.env.PORT || 8010}`
).replace(/\/+$/, "")}/Uploadimages/`;

export const getBlobTempPublicUrl = (blobName?: string | null): string =>
  !blobName ? "" : UPLOAD_URL + blobName;

// ---------- Update / raw query ----------

export const updateModel = async (
  model: string,
  query: Row = {},
  condition: Row,
) => {
  return await (db as any)[model].update(query, { where: condition });
};

export const getResult = async (query: string): Promise<Row[]> => {
  return await (db as any).sequelize.query(query, {
    type: (db as any).sequelize.QueryTypes.SELECT,
  });
};

// LEFT JOIN raw query (Postgres, double quotes)
export const selectWithJoinsV2 = async (
  tableName: string,
  joinClauses: { table: string; alias: string; onClause: any }[],
  whereClauses: Row | null,
  selectColumns: string[],
  orderBy: [string, string][] = [],
  limit?: number | null,
  offset?: number | null,
): Promise<Row[]> => {
  const joinString = joinClauses
    .map(({ table, alias, onClause }) => {
      const onString = Object.entries(onClause)
        .map(([leftKey, rightValue]: [string, any]) => {
          const op = Object.keys(rightValue)[0];
          return `${leftKey} ${op} ${rightValue[op]}`;
        })
        .join(" AND ");
      return `LEFT JOIN "${table}" AS "${alias}" ON ${onString}`;
    })
    .join(" ");

  const whereString = whereClauses
    ? `WHERE ${Object.entries(whereClauses)
        .map(([key, value]) => {
          if (value !== null && typeof value === "object") {
            const op = Object.keys(value)[0];
            const allowed = ["LIKE", "ILIKE", "!=", ">", "<", ">=", "<="];
            if (!allowed.includes(op)) {
              throw new Error(`Unsupported operator: ${op}`);
            }
            return `${key} ${op} '${(value as any)[op]}'`;
          }
          return `${key} = '${value}'`;
        })
        .join(" AND ")}`
    : "";

  const orderString = orderBy.length
    ? `ORDER BY ${orderBy.map((o) => `${o[0]} ${o[1]}`).join(", ")}`
    : "";

  const limitString =
    limit && limit > 0
      ? offset && offset > 0
        ? `LIMIT ${limit} OFFSET ${offset}`
        : `LIMIT ${limit}`
      : "";

  const query = `SELECT ${selectColumns.join(", ")} FROM "${tableName}" ${joinString} ${whereString} ${orderString} ${limitString}`;
  return await getResult(query);
};
