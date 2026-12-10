import { Request, Response } from "express";
import { Op } from "sequelize";
import path from "path";
import fs from "fs";

import db from "../../../models";
import { createUploader } from "../../../middleware/upload";
import {
  successResponse,
  errorResponse,
  requiredmessage,
  selectWithJoins,
  saveModel,
  updateModel,
} from "../../../helper/index";
import { generateSellerCode } from "../../../helper/sellerCode";
import bcrypt from "bcryptjs";

const Seller = db.seller;

const UPLOAD_ROOT = path.join(process.cwd(), "Uploadimages");
const SELLER_DIR = path.join(UPLOAD_ROOT, "seller");

export const upload = createUploader("seller");

const toFilePath = (filename: string) => `seller/${filename}`;

const getCompanyIdFromToken = (req: Request): number | null => {
  const id = (req as any).company?.companyId;
  return id ? Number(id) : null;
};

// -------------------- CREATE SELLER --------------------
export const createSeller = async (req: Request, res: Response) => {
  try {
    const companyId = getCompanyIdFromToken(req);
    if (!companyId) {
      return requiredmessage(res, "Unauthorized. Please login again.");
    }

    const {
      companyName,
      companyType,
      cinNumber,
      panNumber,
      gstNumber,
      companyEmail,
      companyMobile,
      website,
      contactName,
      designation,
      contactMobile,
      contactEmail,
      alternateMobile,
      address,
      country,
      state,
      city,
      pinCode,
      loginEmail,
      password,
      confirmPassword,
    } = req.body;

    if (!companyName?.trim() || !companyType || !panNumber || !companyEmail) {
      return requiredmessage(res, "Required company fields are missing.");
    }
    if (!contactName || !contactMobile || !contactEmail) {
      return requiredmessage(res, "Required contact fields are missing.");
    }
    if (!loginEmail || !password) {
      return requiredmessage(res, "Login credentials are required.");
    }
    if (password !== confirmPassword) {
      return errorResponse(res, "Passwords do not match.");
    }

    // Duplicate login email check
    const existing = (await selectWithJoins(
      "seller",
      [],
      { loginEmail, delete: 0 },
      ["sellerId"],
    )) as any[];

    if (existing.length > 0) {
      return errorResponse(res, "Login email already registered.");
    }

    // Auto generate Seller Code
    const sellerCode = await generateSellerCode(companyId);

    // Files (multer fields)
    const files = req.files as
      | { [fieldname: string]: Express.Multer.File[] }
      | undefined;
    const filePath = (field: string) =>
      files?.[field]?.[0] ? toFilePath(files[field][0].filename) : null;

    const payload: Record<string, any> = {
      companyId,
      sellerCode,
      companyName: companyName.trim(),
      companyType,
      cinNumber: cinNumber || "",
      panNumber: String(panNumber).toUpperCase(),
      gstNumber: gstNumber || "",
      companyEmail,
      companyMobile,
      website: website || "",
      contactName,
      designation,
      contactMobile,
      contactEmail,
      alternateMobile: alternateMobile || "",
      address,
      country,
      state,
      city,
      pinCode,
      panCard: filePath("panCard"),
      gstCertificate: filePath("gstCertificate"),
      incorporation: filePath("incorporation"),
      rbiCertificate: filePath("rbiCertificate"),
      authorizationLetter: filePath("authorizationLetter"),
      companyLogo: filePath("companyLogo"),
      otherDocument: filePath("otherDocument"),
      loginEmail,
      password, // hash later / as per your auth flow
      status: "active",
      delete: 0,
      created: new Date(),
      updated: new Date(),
    };

    const sellerData: any = await saveModel("seller", payload);
    const sellerId = sellerData?.sellerId;

    if (!sellerId) {
      return errorResponse(res, "Failed to create seller.");
    }

    return successResponse(
      res,
      { sellerId, sellerCode },
      "Seller created successfully.",
    );
  } catch (error) {
    return errorResponse(res, "Something Went Wrong", error);
  }
};

// -------------------- GET ALL SELLERS (scoped by company) --------------------
export const getAllSellers = async (req: Request, res: Response) => {
  try {
    const companyId = getCompanyIdFromToken(req);
    if (!companyId) {
      return requiredmessage(
        res,
        "Invalid or expired session. Please login again.",
      );
    }

    const sellers = await selectWithJoins(
      "seller",
      [],
      { companyId, delete: 0 },
      [
        "sellerId",
        "sellerCode",
        "companyName",
        "companyType",
        "contactName",
        "contactMobile",
        "contactEmail",
        "city",
        "status",
        "created",
      ],
    );

    return successResponse(res, sellers, "Seller list fetched successfully.");
  } catch (error) {
    return errorResponse(res, "Something Went Wrong", error);
  }
};

// -------------------- GET SINGLE SELLER --------------------
export const getSellerById = async (req: Request, res: Response) => {
  try {
    const companyId = getCompanyIdFromToken(req);
    if (!companyId) return requiredmessage(res, "Unauthorized.");

    const sellerId = req.params.sellerId;
    if (!sellerId) return requiredmessage(res, "sellerId is required.");

    const rows: any[] = await selectWithJoins(
      "seller",
      [],
      { sellerId, companyId, delete: 0 },
      [
        "sellerId",
        "sellerCode",
        "companyName",
        "companyType",
        "cinNumber",
        "panNumber",
        "gstNumber",
        "companyEmail",
        "companyMobile",
        "website",
        "contactName",
        "designation",
        "contactMobile",
        "contactEmail",
        "alternateMobile",
        "address",
        "country",
        "state",
        "city",
        "pinCode",
        "panCard",
        "gstCertificate",
        "incorporation",
        "rbiCertificate",
        "authorizationLetter",
        "companyLogo",
        "otherDocument",
        "loginEmail",
        "status",
        "created",
        "updated",
      ],
    );

    if (rows.length === 0) {
      return requiredmessage(res, "Seller not found.");
    }

    return successResponse(res, rows[0], "Seller fetched successfully.");
  } catch (error) {
    return errorResponse(res, "Something Went Wrong", error);
  }
};

// -------------------- UPDATE SELLER --------------------

// helper: delete old file from disk
const deleteUploaded = (relativePath: string | null | undefined) => {
  if (!relativePath) return;
  const full = path.join(process.cwd(), "Uploadimages", relativePath);
  if (fs.existsSync(full)) {
    try {
      fs.unlinkSync(full);
    } catch {
      /* ignore */
    }
  }
};

export const updateSeller = async (req: Request, res: Response) => {
  try {
    const companyId = getCompanyIdFromToken(req);
    if (!companyId) return requiredmessage(res, "Unauthorized.");

    const { sellerId, password, confirmPassword, ...body } = req.body;
    if (!sellerId) return requiredmessage(res, "sellerId is required.");

    // Fetch existing (need old file paths + old loginEmail)
    const existingRows: any[] = await selectWithJoins(
      "seller",
      [],
      { sellerId, companyId, delete: 0 },
      [
        "sellerId",
        "loginEmail",
        "panCard",
        "gstCertificate",
        "incorporation",
        "rbiCertificate",
        "authorizationLetter",
        "companyLogo",
        "otherDocument",
      ],
    );
    if (existingRows.length === 0) {
      return requiredmessage(res, "Seller not found.");
    }
    const existing = existingRows[0];

    // loginEmail uniqueness (exclude self)
    if (body.loginEmail && body.loginEmail !== existing.loginEmail) {
      const clash: any[] = await selectWithJoins(
        "seller",
        [],
        { loginEmail: body.loginEmail, delete: 0 },
        ["sellerId"],
      );
      if (clash.some((r) => Number(r.sellerId) !== Number(sellerId))) {
        return errorResponse(res, "Login email already in use.");
      }
    }

    const updatePayload: Record<string, any> = {
      ...body,
      updated: new Date(),
    };

    // Password — only update if user actually provided one
    if (typeof password === "string" && password.trim().length > 0) {
      if (password !== confirmPassword) {
        return errorResponse(res, "Passwords do not match.");
      }
      const salt = await bcrypt.genSalt(10);
      updatePayload.password = await bcrypt.hash(password, salt);
    }

    // Never overwrite these
    delete updatePayload.sellerCode;
    delete updatePayload.companyId;

    // Handle file replacements + delete old file
    const files = req.files as
      | { [fieldname: string]: Express.Multer.File[] }
      | undefined;

    const docFields = [
      "panCard",
      "gstCertificate",
      "incorporation",
      "rbiCertificate",
      "authorizationLetter",
      "companyLogo",
      "otherDocument",
    ];
    for (const field of docFields) {
      const uploaded = files?.[field]?.[0];
      if (uploaded) {
        updatePayload[field] = toFilePath(uploaded.filename);
        // delete old
        if (existing[field]) deleteUploaded(existing[field]);
      }
    }

    await updateModel("seller", updatePayload, { sellerId, companyId });

    return successResponse(res, { sellerId }, "Seller updated successfully.");
  } catch (error) {
    return errorResponse(res, "Something Went Wrong", error);
  }
};

// -------------------- SOFT DELETE SELLER --------------------
export const deleteSeller = async (req: Request, res: Response) => {
  try {
    const companyId = getCompanyIdFromToken(req);
    if (!companyId) return requiredmessage(res, "Unauthorized.");

    const sellerId = req.body.sellerId;
    if (!sellerId) return requiredmessage(res, "sellerId is required.");

    const existing: any[] = await selectWithJoins(
      "seller",
      [],
      { sellerId, companyId, delete: 0 },
      ["sellerId"],
    );
    if (existing.length === 0) return requiredmessage(res, "Seller not found.");

    await updateModel(
      "seller",
      { delete: 1, updated: new Date() },
      { sellerId, companyId },
    );

    return successResponse(res, {}, "Seller deleted successfully.");
  } catch (error) {
    return errorResponse(res, "Something Went Wrong", error);
  }
};

// -------------------- PREVIEW SELLER CODE --------------------
export const previewSellerCode = async (req: Request, res: Response) => {
  try {
    const companyId = getCompanyIdFromToken(req);
    if (!companyId) return requiredmessage(res, "Unauthorized.");

    const sellerCode = await generateSellerCode(companyId);
    return successResponse(res, { sellerCode }, "Preview generated.");
  } catch (error) {
    return errorResponse(res, "Something Went Wrong", error);
  }
};
