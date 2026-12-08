import { Request, Response, NextFunction } from "express";
import db from "../models";
import jwt from "jsonwebtoken";
import crypto from "crypto";

const sha256 = (v: string) =>
  crypto.createHash("sha256").update(v).digest("hex");

const buyerToken = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const token = req.headers["x-token"];

    if (!token || typeof token !== "string") {
      res.status(401).json({ success: false, message: "Token is not provided" });
      return;
    }

    // Verify JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as {
      buyerId: number;
      mobile: string;
      type: string;
    };

    if (decoded.type !== "buyer") {
      res.status(401).json({ success: false, message: "Invalid token type" });
      return;
    }

    // Check buyer in database (using hashed token if you choose to hash it, 
    // but following your admin example, I'll check raw token for now)
    const buyer = await db.buyer.findOne({
      where: {
        buyerId: decoded.buyerId,
        token: token, // Note: If you hash tokens like company, change to sha256(token)
        delete: 0,
      },
    });

    if (!buyer) {
      res.status(401).json({ success: false, message: "Invalid token. Please login again." });
      return;
    }

    if (buyer.getDataValue("status") === "blocked") {
      res.status(403).json({ success: false, message: "Your account is blocked." });
      return;
    }

    // Store buyer details
    res.locals.buyer = buyer;

    next();
  } catch (error) {
    console.error("Buyer Token Error:", error);
    res.status(401).json({ success: false, message: "Invalid or expired token" });
  }
};

export default buyerToken;