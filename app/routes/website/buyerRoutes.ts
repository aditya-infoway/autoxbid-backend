import { Router } from "express";
import multer from "multer";
import {
  sendOtp,
  registerBuyer,
  uploadBuyerDocs,
  sendLoginEmailOtp,
  verifyEmailOtpAndLogin,
  getProfile,
  updateProfilePhoto,
} from "../../controllers/website/controller/buyercontroller";
import {
  sendOtp as sendOtpValidator,
  registerBuyer as registerBuyerValidator,
} from "../../controllers/website/validator/buyerValidator";
import { errorResponse } from "../../helper";
import buyerToken from "../../middleware/buyerToken";

const router = Router();
const upload = multer(); // <--- Initialize multer

// Validation Middleware (Using Joi)
const validate = (schema: any) => (req: any, res: any, next: any) => {
  const { error } = schema.validate(req.body ?? {}, { abortEarly: false });
  if (error) {
    return errorResponse(res, "Validation failed", error.details[0].message);
  }
  next();
};

// --- REGISTRATION ROUTES ---
router.post("/send-otp", validate(sendOtpValidator), sendOtp);
router.post(
  "/register",
  uploadBuyerDocs,
  validate(registerBuyerValidator),
  registerBuyer,
);

// --- LOGIN ROUTES ---
// Add upload.none() here so it can parse the email from FormData
router.post("/send-login-email-otp", upload.none(), sendLoginEmailOtp);

// Add upload.none() here to parse email and otp
router.post("/verify-login", upload.none(), verifyEmailOtpAndLogin);

// router.post("/update-photo", buyerToken, uploadBuyerDocs, updateProfilePhoto);

router.get("/profile", buyerToken, getProfile);

router.post(
  "/update-photo",
  buyerToken, 
  uploadBuyerDocs, 
  updateProfilePhoto, 
);

export default router;
