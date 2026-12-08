import { Request, Response } from "express";
import db from "../../../models";
import jwt from "jsonwebtoken";
import path from "path";
import fs from "fs";
import { createUploader } from "../../../middleware/upload"; // Adjust path if needed

const Buyer = db.buyer;

const UPLOAD_ROOT = path.join(process.cwd(), "Uploadimages");
const BUYER_DIR = path.join(UPLOAD_ROOT, "buyers");

export const uploadBuyerDocs = createUploader("buyers").fields([
  { name: "profilePhoto", maxCount: 1 },
  { name: "panCard", maxCount: 1 },
  { name: "identityProof", maxCount: 1 },
  { name: "addressProof", maxCount: 1 },
  { name: "businessProof", maxCount: 1 },
  { name: "authorizationLetter", maxCount: 1 },
  { name: "bankProof", maxCount: 1 },
]);

const getFilePath = (files: any, fieldName: string) => {
  if (files && files[fieldName] && files[fieldName][0]) {
    return `/Uploadimages/buyers/${files[fieldName][0].filename}`;
  }
  return null;
};

// 1. STATIC OTP SEND
export const sendOtp = async (req: Request, res: Response) => {
  try {
    const { mobile } = req.body;
    if (!mobile) {
      return res.status(400).json({ success: false, message: "Mobile number is required." });
    }

    // TODO: Integrate SMS provider here later
    // For now, OTP is static: 123456
    return res.status(200).json({
      success: true,
      message: "OTP sent successfully. (Use 123456 for testing)",
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// 2. REGISTER BUYER
export const registerBuyer = async (req: Request, res: Response) => {
  try {
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };
    const { mobile, otp, ...bodyData } = req.body;

    // STATIC OTP VERIFICATION
    if (otp !== "123456") {
      return res.status(400).json({ success: false, message: "Invalid OTP. Use 123456 for testing." });
    }

    // Check if mobile exists
    const existingBuyer = await Buyer.findOne({ where: { mobile, delete: 0 } });
    if (existingBuyer) {
      return res.status(400).json({ success: false, message: "This mobile number is already registered." });
    }

    // Prepare KYC JSON
    const kycDocuments = {
      panCard: getFilePath(files, "panCard"),
      identityProof: getFilePath(files, "identityProof"),
      addressProof: getFilePath(files, "addressProof"),
      businessProof: getFilePath(files, "businessProof"),
      authorizationLetter: getFilePath(files, "authorizationLetter"),
    };

    // Create Buyer
    const newBuyer = await Buyer.create({
      ...bodyData,
      mobile,
      isMobileVerified: true,
      profilePhoto: getFilePath(files, "profilePhoto"),
      bankProof: getFilePath(files, "bankProof"),
      kycDocuments,
      // Convert string booleans to actual booleans if they come from multipart/form-data
      status: "active",
      delete: 0,
      created: new Date(),
      updated: new Date(),
    });

    // Generate JWT Token (Similar to admin)
    const token = jwt.sign(
      {
        buyerId: newBuyer.getDataValue("buyerId"),
        mobile: newBuyer.getDataValue("mobile"),
        type: "buyer",
      },
      process.env.JWT_SECRET as string,
      { expiresIn: "7d" }
    );

    // Save Token in Database
    await newBuyer.update({ token });

    return res.status(201).json({
      success: true,
      message: "Registration successful.",
      token,
      data: { buyerId: newBuyer.getDataValue("buyerId"), fullName: newBuyer.getDataValue("fullName") },
    });

  } catch (error: any) {
    console.error("Buyer Registration Error:", error);
    return res.status(500).json({ success: false, message: error.message || "Failed to register buyer." });
  }
};