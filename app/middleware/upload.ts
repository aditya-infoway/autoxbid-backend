

import multer, { FileFilterCallback } from "multer";
import path from "path";
import fs from "fs";
import { Request } from "express";

// Reusable Upload Factory
// Example:
// createUploader("company_logo")
// createUploader("product_images")
// createUploader("admin_profile")

export const createUploader = (subfolder: string) => {

    const uploadPath = path.join(
        process.cwd(),
        "Uploadimages",
        subfolder
    );

    // Create folder if not exists
    if (!fs.existsSync(uploadPath)) {
        fs.mkdirSync(uploadPath, { recursive: true });
    }

    // Storage Configuration
    const storage = multer.diskStorage({

        destination: (
            req: Request,
            file: Express.Multer.File,
            cb: (error: Error | null, destination: string) => void
        ) => {
            cb(null, uploadPath);
        },

        filename: (
            req: Request,
            file: Express.Multer.File,
            cb: (error: Error | null, filename: string) => void
        ) => {

            const ext = path.extname(file.originalname).toLowerCase();

            const uniqueName =
                subfolder + "_" + Date.now() + "_" +
                Math.round(Math.random() * 1e9) + ext;

            cb(null, uniqueName);
        },
    });

    // File Filter
    const fileFilter = (
        req: Request,
        file: Express.Multer.File,
        cb: FileFilterCallback
    ) => {

        const allowedExtensions = [
            ".jpeg",
            ".jpg",
            ".png",
            ".webp",
            ".jfif",
        ];

        const ext = path.extname(file.originalname).toLowerCase();

        const allowedMimeTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (
            allowedExtensions.includes(ext) &&
            allowedMimeTypes.includes(file.mimetype)
        ) {
            cb(null, true);
        } else {
            cb(
                new Error(
                    "Only jpeg, jpg, png, webp and jfif images are allowed"
                )
            );
        }
    };

    // Multer Configuration
    return multer({
        storage,
        fileFilter,
        limits: {
            fileSize: 5 * 1024 * 1024, // 5MB
        },
    });
};