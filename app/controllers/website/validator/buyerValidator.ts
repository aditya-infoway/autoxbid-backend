import Joi from "joi";

export const sendOtp = Joi.object({
  mobile: Joi.string()
    .length(10)
    .pattern(/^[0-9]+$/)
    .required()
    .messages({
      "string.empty": "Mobile number is required",
      "string.length": "Mobile number must be exactly 10 digits",
      "string.pattern.base": "Mobile number must contain only numbers",
      "any.required": "Mobile number is required",
    }),
});

export const registerBuyer = Joi.object({
  mobile: Joi.string()
    .length(10)
    .pattern(/^[0-9]+$/)
    .required()
    .messages({
      "string.empty": "Mobile number is required",
      "string.length": "Mobile number must be exactly 10 digits",
      "any.required": "Mobile number is required",
    }),

  otp: Joi.string().length(6).required().messages({
    "string.empty": "OTP is required",
    "string.length": "OTP must be 6 digits",
    "any.required": "OTP is required",
  }),

  buyerType: Joi.string().valid("dealer", "individual").required().messages({
    "any.only": "Buyer type must be either 'dealer' or 'individual'",
    "any.required": "Buyer type is required",
  }),

  // --- Personal Details ---
  fullName: Joi.string().trim().required().messages({
    "string.empty": "Full name is required",
    "any.required": "Full name is required",
  }),

  birthDate: Joi.date()
    .iso()
    .required()
    .custom((value, helpers) => {
      const dob = new Date(value);
      const today = new Date();

      // Check for future date
      if (dob > today) {
        return helpers.message({
          custom: "Birth date cannot be in the future",
        } as any);
      }

      // Check for 18+ years
      let age = today.getFullYear() - dob.getFullYear();
      const monthDiff = today.getMonth() - dob.getMonth();
      if (
        monthDiff < 0 ||
        (monthDiff === 0 && today.getDate() < dob.getDate())
      ) {
        age--;
      }

      if (age < 18) {
        return helpers.message({
          custom: "You must be at least 18 years old to register",
        } as any);
      }
      return value;
    })
    .messages({
      "date.base": "Please enter a valid birth date",
      "date.format": "Birth date must be a valid ISO date (YYYY-MM-DD)",
      "any.required": "Birth date is required",
    }),

  email: Joi.string().email().required().messages({
    "string.empty": "Email is required",
    "string.email": "Please enter a valid email",
    "any.required": "Email is required",
  }),

  pan: Joi.string().length(10).alphanum().uppercase().required().messages({
    "string.empty": "PAN number is required",
    "string.length": "PAN number must be exactly 10 characters",
    "any.required": "PAN number is required",
  }),

  // --- Business Details (Conditional: Only required if dealer) ---
  businessName: Joi.string().when("buyerType", {
    is: "dealer",
    then: Joi.required().messages({
      "string.empty": "Business name is required for dealers",
      "any.required": "Business name is required for dealers",
    }),
    otherwise: Joi.optional().allow("", null),
  }),

  businessType: Joi.string().when("buyerType", {
    is: "dealer",
    then: Joi.required().messages({
      "string.empty": "Business type is required for dealers",
      "any.required": "Business type is required for dealers",
    }),
    otherwise: Joi.optional().allow("", null),
  }),

  authorizedPerson: Joi.string().when("buyerType", {
    is: "dealer",
    then: Joi.required().messages({
      "string.empty": "Authorized person name is required for dealers",
      "any.required": "Authorized person name is required for dealers",
    }),
    otherwise: Joi.optional().allow("", null),
  }),

  businessPan: Joi.string()
    .length(10)
    .alphanum()
    .uppercase()
    .when("buyerType", {
      is: "dealer",
      then: Joi.required().messages({
        "string.empty": "Business PAN is required for dealers",
        "string.length": "Business PAN must be exactly 10 characters",
        "any.required": "Business PAN is required for dealers",
      }),
      otherwise: Joi.optional().allow("", null),
    }),

  gst: Joi.string().length(15).allow("", null).optional(),

  businessRegistration: Joi.string().allow("", null).optional(),

  // --- Address Details ---
  addressType: Joi.string().valid("Current", "Permanent").required().messages({
    "any.only": "Address type must be either 'Current' or 'Permanent'",
    "any.required": "Address type is required",
  }),

  address: Joi.string().trim().required().messages({
    "string.empty": "Address is required",
    "any.required": "Address is required",
  }),

  country: Joi.string().trim().required().messages({
    "string.empty": "Country is required",
    "any.required": "Country is required",
  }),

  state: Joi.string().trim().required().messages({
    "string.empty": "State is required",
    "any.required": "State is required",
  }),

  district: Joi.string().trim().required().messages({
    "string.empty": "District is required",
    "any.required": "District is required",
  }),

  city: Joi.string().trim().required().messages({
    "string.empty": "City is required",
    "any.required": "City is required",
  }),

  pincode: Joi.string()
    .length(6)
    .pattern(/^[0-9]+$/)
    .required()
    .messages({
      "string.empty": "Pincode is required",
      "string.length": "Pincode must be exactly 6 digits",
      "any.required": "Pincode is required",
    }),

  // --- Bank Details ---
  accountHolder: Joi.string().trim().required().messages({
    "string.empty": "Account holder name is required",
    "any.required": "Account holder name is required",
  }),

  bankName: Joi.string().trim().required().messages({
    "string.empty": "Bank name is required",
    "any.required": "Bank name is required",
  }),

  accountNumber: Joi.string().trim().required().messages({
    "string.empty": "Account number is required",
    "any.required": "Account number is required",
  }),

  confirmAccount: Joi.string()
    .valid(Joi.ref("accountNumber"))
    .required()
    .messages({
      "any.only": "Account numbers do not match",
      "any.required": "Confirm account number is required",
    }),

  ifsc: Joi.string().length(11).uppercase().required().messages({
    "string.empty": "IFSC code is required",
    "string.length": "IFSC code must be exactly 11 characters",
    "any.required": "IFSC code is required",
  }),

  // --- Consents (Using string format because they will come as strings in multipart/form-data) ---
  termsAccepted: Joi.string().valid("true").required().messages({
    "any.only": "You must accept the Terms & Conditions",
    "any.required": "You must accept the Terms & Conditions",
  }),

  auctionPolicyAccepted: Joi.string().valid("true").required().messages({
    "any.only": "You must accept the Auction Policy",
    "any.required": "You must accept the Auction Policy",
  }),

  privacyPolicyAccepted: Joi.string().valid("true").required().messages({
    "any.only": "You must accept the Privacy Policy",
    "any.required": "You must accept the Privacy Policy",
  }),
});
