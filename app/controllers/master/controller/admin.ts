import { Request, Response } from "express";
import db from "../../../models";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        // Find Admin
        const admin = await db.admin.findOne({
            where: {
                email,
                delete: 0,
            },
        });

        if (!admin) {
            return res.status(401).json({
                success: false,
                message: "Admin not found",
            });
        }

        // Verify Password
        const isPasswordValid = await bcrypt.compare(
            password,
            admin.getDataValue("password")
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid password",
            });
        }

        // Generate JWT Token
        const token = jwt.sign(
            {
                adminId: admin.getDataValue("adminId"),
                email: admin.getDataValue("email"),
            },
            process.env.JWT_SECRET as string,
            {
                expiresIn: "7d",
            }
        );

        // Save Token in Database
        await admin.update({
            token: token,
        });

        // Remove password from response
        const adminData = admin.toJSON();

        delete adminData.password;
        delete adminData.token;

        return res.status(200).json({
            success: true,
            message: "Login successfully",
            token,
            data: adminData,
        });

    } catch (error) {
        console.error("Admin Login Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};