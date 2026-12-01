import Joi from "joi";

export const createVariantValidator = Joi.object({
  brandId: Joi.number().integer().positive().required(),
  modelId: Joi.number().integer().positive().required(),
  yearId: Joi.number().integer().positive().required(),
  variantName: Joi.string().trim().min(1).max(150).required(),
  status: Joi.string().valid("active", "inactive").default("active"),
});

export const updateVariantValidator = Joi.object({
  variantId: Joi.number().integer().positive().required(),
  brandId: Joi.number().integer().positive().required(),
  modelId: Joi.number().integer().positive().required(),
  yearId: Joi.number().integer().positive().required(),
  variantName: Joi.string().trim().min(1).max(150).required(),
  status: Joi.string().valid("active", "inactive").required(),
});

export const variantStatusValidator = Joi.object({
  status: Joi.string().valid("active", "inactive").required(),
});

export const variantIdValidator = Joi.object({
  variantId: Joi.number().integer().positive().required(),
});