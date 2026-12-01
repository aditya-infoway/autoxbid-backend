import { Request, Response, NextFunction } from "express";
import db from "../models";
import jwt from "jsonwebtoken";

const adminToken = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const token = req.headers["x-token"];

        if (!token || typeof token !== "string") {
            res.status(401).json({
                success: false,
                message: "Token is not provided",
            });
            return;
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not configured");
        }

        // Verify JWT
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        ) as { adminId: number; email: string };

        // Check admin in database
        const admin = await db.admin.findOne({
            where: {
                adminId: decoded.adminId,
                token: token,
                delete: 0,
            },
        });

        if (!admin) {
            res.status(401).json({
                success: false,
                message: "Invalid token. Please login again.",
            });
            return;
        }

        // Store admin details
        res.locals.admin = admin;

        next();

    } catch (error) {
        console.error("Admin Token Error:", error);

        res.status(401).json({
            success: false,
            message: "Invalid or expired token",
        });
    }
};

export default adminToken;