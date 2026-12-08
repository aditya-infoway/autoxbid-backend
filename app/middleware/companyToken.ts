import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { selectWithJoins } from "../helper/index";

const sha256 = (v: string) =>
  crypto.createHash("sha256").update(v).digest("hex");

// 403 isliye: ApiHelper.tsx 403 pe automatic Logout() kar deta hai
const deny = (res: Response, message: string) =>
  res.status(403).json({ status: 403, success: false, message });

export const checkCompanyToken = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const token = req.headers["x-token"];
    if (!token || typeof token !== "string") {
      deny(res, "Token is required");
      return;
    }

    let decoded: any;
    try {
      decoded = jwt.verify(token, process.env.COMPANY_JWT_SECRET as string);
    } catch {
      deny(res, "Session expired. Please login again.");
      return;
    }

    if (decoded.type !== "company") {
      deny(res, "Invalid token");
      return;
    }

    const rows = await selectWithJoins(
      "company",
      [],
      { companyId: decoded.companyId, token: sha256(token), delete: 0 },
      ["companyId", "companyName", "email", "status"],
    );

    if (rows.length === 0) {
      deny(res, "Invalid or expired token. Please login again.");
      return;
    }

    if (rows[0].status !== "APPROVED") {
      deny(res, "Company is not approved.");
      return;
    }

    (req as any).company = rows[0];
    next();
  } catch (err) {
    console.log(err);
    deny(res, "Invalid token");
  }
};
