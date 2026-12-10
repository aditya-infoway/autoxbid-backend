import { Request, Response } from "express";
import db from "../../../models";
import jwt from "jsonwebtoken";
import path from "path";
import fs from "fs";
import { createUploader } from "../../../middleware/upload";
import { sendEmail } from "../../../helper/sendEmail";

const loginOtpCache = new Map<string, { code: string; expiresAt: number }>();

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
      return res
        .status(400)
        .json({ success: false, message: "Mobile number is required." });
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
    const email = String(bodyData.email || "")
      .trim()
      .toLowerCase();

    // STATIC OTP VERIFICATION
    if (otp !== "123456") {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP. Use 123456 for testing.",
      });
    }

    // Check if mobile exists
    const existingBuyer = await Buyer.findOne({ where: { mobile, delete: 0 } });
    if (existingBuyer) {
      return res.status(400).json({
        success: false,
        message: "This mobile number is already registered.",
      });
    }

    // Check if email exists
    const existingEmail = await Buyer.findOne({ where: { email, delete: 0 } });
    if (existingEmail) {
      return res.status(400).json({
        success: false,
        message: "This email is already registered.",
      });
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
      email,
      mobile,
      isMobileVerified: true,
      profilePhoto: getFilePath(files, "profilePhoto"),
      bankProof: getFilePath(files, "bankProof"),
      kycDocuments,
      status: "pending", // admin must approve before login
      delete: 0,
      created: new Date(),
      updated: new Date(),
    });

    return res.status(201).json({
      success: true,
      message:
        "Registration successful. Your account is pending admin approval.",
      data: {
        buyerId: newBuyer.getDataValue("buyerId"),
        fullName: newBuyer.getDataValue("fullName"),
      },
    });
  } catch (error: any) {
    console.error("Buyer Registration Error:", error);
    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(400).json({
        success: false,
        message: "This email or mobile number is already registered.",
      });
    }
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to register buyer.",
    });
  }
};

// ... existing sendOtp and registerBuyer

// ==========================================
// LOGIN FLOW (Email + Real OTP)
// ==========================================

// 3A. SEND LOGIN OTP VIA EMAIL
export const sendLoginEmailOtp = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res
        .status(400)
        .json({ success: false, message: "Email is required." });
    }

    const buyer = await Buyer.findOne({ where: { email, delete: 0 } });
    if (!buyer) {
      return res.status(404).json({
        success: false,
        message: "Account not found. Please register.",
      });
    }

    // Check Admin Approval Status
    const status = buyer.getDataValue("status");
    if (status === "pending") {
      return res.status(400).json({
        success: false,
        message: "Your account is pending admin not approved yet.",
      });
    }
    if (status === "blocked") {
      return res.status(403).json({
        success: false,
        message: "Your account has been rejected/blocked.",
      });
    }

    // Generate 6-digit OTP
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();

    // Store in cache (Valid for 5 minutes)
    loginOtpCache.set(email, {
      code: otpCode,
      expiresAt: Date.now() + 5 * 60 * 1000,
    });

    // Send Email
    await sendEmail(email, "Your AutoBid Login OTP", otpCode);

    return res
      .status(200)
      .json({ success: true, message: "OTP sent to your email." });
  } catch (error: any) {
    console.error("Email Error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Failed to send OTP email." });
  }
};

// 3B. VERIFY EMAIL OTP & LOGIN
export const verifyEmailOtpAndLogin = async (req: Request, res: Response) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res
        .status(400)
        .json({ success: false, message: "Email and OTP are required." });
    }

    // Check Cache
    const cachedData = loginOtpCache.get(email);
    if (!cachedData) {
      return res
        .status(400)
        .json({ success: false, message: "OTP expired or not requested." });
    }

    if (cachedData.expiresAt < Date.now()) {
      loginOtpCache.delete(email);
      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please request a new one.",
      });
    }

    if (cachedData.code !== otp) {
      return res.status(400).json({ success: false, message: "Invalid OTP." });
    }

    // OTP is valid, proceed to login
    const buyer = await Buyer.findOne({ where: { email, delete: 0 } });
    if (!buyer) {
      return res
        .status(404)
        .json({ success: false, message: "Account not found." });
    }

    // Generate JWT
    const token = jwt.sign(
      { buyerId: buyer.getDataValue("buyerId"), email, type: "buyer" },
      process.env.JWT_SECRET as string,
      { expiresIn: "7d" },
    );

    await buyer.update({ token });

    // Clear OTP from cache
    loginOtpCache.delete(email);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      data: {
        buyerId: buyer.getDataValue("buyerId"),
        fullName: buyer.getDataValue("fullName"),
      },
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// 4. GET PROFILE
export const getProfile = async (req: Request, res: Response) => {
  try {
    // The buyerToken middleware stores the logged-in user in res.locals.buyer
    const buyer = res.locals.buyer;

    if (!buyer) {
      return res
        .status(401)
        .json({ success: false, message: "Unauthorized. Please login again." });
    }

    // Remove sensitive data before sending to frontend
    const profileData = buyer.toJSON();
    delete profileData.token;
    delete profileData.password;

    return res.status(200).json({ success: true, data: profileData });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// 5. UPDATE PROFILE PHOTO
export const updateProfilePhoto = async (req: Request, res: Response) => {
  try {
    // buyerToken middleware attaches buyer to res.locals
    const buyerId = res.locals.buyer.buyerId;

    // multer puts files in req.files when using .fields()
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };
    const profilePhoto = files?.["profilePhoto"]?.[0];

    if (!profilePhoto) {
      return res
        .status(400)
        .json({ success: false, message: "No image provided." });
    }

    const photoPath = `/Uploadimages/buyers/${profilePhoto.filename}`;

    const buyer = await Buyer.findOne({ where: { buyerId, delete: 0 } });
    if (!buyer) {
      return res
        .status(404)
        .json({ success: false, message: "Buyer not found." });
    }

    await buyer.update({ profilePhoto: photoPath, updated: new Date() });

    return res.status(200).json({
      success: true,
      message: "Profile photo updated successfully",
      profilePhoto: photoPath,
    });
  } catch (error: any) {
    console.error("Update Photo Error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
