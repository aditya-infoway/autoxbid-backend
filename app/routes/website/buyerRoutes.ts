import { Router } from "express";
import {
  sendOtp,
  registerBuyer,
  uploadBuyerDocs,
} from "../../controllers/website/controller/buyercontroller";
import {
  sendOtp as sendOtpValidator,
  registerBuyer as registerBuyerValidator,
} from "../../controllers/website/validator/buyerValidator";
import { errorResponse } from "../../helper"; // Adjust path

const router = Router();

// Validation Middleware (Using Joi)
const validate = (schema: any) => (req: any, res: any, next: any) => {
  const { error } = schema.validate(req.body, { abortEarly: false });
  if (error) {
    return errorResponse(
      res,
      "Validation failed",
      error.details[0].message,
      400,
    );
  }
  next();
};

// Routes
router.post("/send-otp", validate(sendOtpValidator), sendOtp);
router.post(
  "/register",
  uploadBuyerDocs,
  validate(registerBuyerValidator),
  registerBuyer,
);

export default router;
