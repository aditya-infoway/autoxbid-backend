import Joi from "joi";

export const createSellerValidator = Joi.object({
  companyName: Joi.string().trim().min(2).max(255).required(),
  companyType: Joi.string()
    .valid("Bank", "NBFC", "Financial Institution")
    .required(),
  cinNumber: Joi.string().allow("").max(21).optional(),
  panNumber: Joi.string()
    .regex(/^[A-Z]{5}\d{4}[A-Z]$/i)
    .required(),
  gstNumber: Joi.string().allow("").max(15).optional(),
  companyEmail: Joi.string().email().required(),
  companyMobile: Joi.string()
    .regex(/^[6-9]\d{9}$/)
    .required(),
  website: Joi.string().allow("").optional(),

  contactName: Joi.string().required(),
  designation: Joi.string().required(),
  contactMobile: Joi.string()
    .regex(/^[6-9]\d{9}$/)
    .required(),
  contactEmail: Joi.string().email().required(),
  alternateMobile: Joi.string().allow("").optional(),

  address: Joi.string().required(),
  country: Joi.string().required(),
  state: Joi.string().required(),
  city: Joi.string().required(),
  pinCode: Joi.string().required(),

  loginEmail: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  confirmPassword: Joi.any().valid(Joi.ref("password")).required(),
});
