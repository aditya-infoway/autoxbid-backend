import bcrypt from "bcryptjs";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import type { Request, Response } from "express";
import {
  errorResponse,
  successResponse,
  requiredmessage,
  selectWithJoins,
} from "../../../helper/index";
import { todayIST } from "../../../helper/dateHelper";
import db from "../../../models/index";

const sha256 = (v: string) =>
  crypto.createHash("sha256").update(v).digest("hex");

// ---- Login ----
export const companyLogin = async (req: Request, res: Response) => {
  try {
    const email: string = req.body.email || "";
    const password: string = req.body.password || "";

    if (!email || !password) {
      return requiredmessage(res, "Email and Password are required.");
    }

    const rows: any[] = await selectWithJoins(
      "company",
      [],
      { email, delete: 0 },
      [
        "companyId",
        "companyName",
        "email",
        "password",
        "expiryDate",
        "status",
      ],
    );

    if (rows.length === 0) {
      return requiredmessage(res, "Invalid Email or Password");
    }

    const company = rows[0];

    const isPasswordValid = await bcrypt.compare(password, company.password);
    if (!isPasswordValid) {
      return requiredmessage(res, "Invalid Email or Password");
    }

    if (company.status !== "APPROVED") {
      return requiredmessage(res, "Your registration is not approved yet.");
    }

    // ---- Expiry check (DATEONLY string compare, IST safe) ----
    if (company.expiryDate && company.expiryDate < todayIST()) {
      return requiredmessage(
        res,
        "Your subscription has expired. Please contact the administrator to renew.",
      );
    }

    // ---- JWT ----
    const token = jwt.sign(
      { companyId: company.companyId, email: company.email, type: "company" },
      process.env.COMPANY_JWT_SECRET as string,
      { expiresIn: "8h" },
    );

    // DB me sirf hash (column STRING(100), sha256 hex = 64 chars)
    await db.company.update(
      { token: sha256(token), updated: new Date() },
      { where: { companyId: company.companyId, delete: 0 }, silent: true },
    );

    return successResponse(
      res,
      {
        companyId: company.companyId,
        companyName: company.companyName,
        email: company.email,
        token,
      },
      "Login Successfully.",
    );
  } catch (error) {
    return errorResponse(res, "Something Went Wrong", error);
  }
};

// ---- Logged-in company ka apna profile ----
export const getProfile = async (req: Request, res: Response) => {
  try {
    const rows: any[] = await selectWithJoins(
      "company",
      [],
      { companyId: (req as any).company?.companyId, delete: 0 },
      [
        "companyId",
        "companyName",
        "companyAddress",
        "email",
        "contactNumber",
        "expiryDate",
      ],
    );

    if (rows.length === 0) {
      return requiredmessage(res, "Company not found.");
    }

    return successResponse(res, rows[0], "Profile fetched successfully.");
  } catch (error) {
    return errorResponse(res, "Something Went Wrong", error);
  }
};

export const getFinancialYears = async (_req: Request, res: Response) => {
  try {
    // TODO: companyDetails + financialYear tables bante hi real query lagegi
    return successResponse(res, [], "Financial years fetched successfully.");
  } catch (error) {
    return errorResponse(res, "Something Went Wrong", error);
  }
};