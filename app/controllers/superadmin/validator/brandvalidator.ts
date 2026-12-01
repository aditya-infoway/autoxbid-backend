import Joi from "joi";

export const createBrandValidator = Joi.object({
  brandName: Joi.string().trim().min(2).max(150).required(),
  companyId: Joi.number().integer().positive().required(),
  categoryId: Joi.number().integer().positive().required(),
  status: Joi.string().valid("active", "inactive").default("active"),
});

export const updateBrandValidator = Joi.object({
  brandId: Joi.number().integer().positive().required(),
  brandName: Joi.string().trim().min(2).max(150).required(),
  companyId: Joi.number().integer().positive().required(),
  categoryId: Joi.number().integer().positive().required(),
  status: Joi.string().valid("active", "inactive").required(),
});

export const brandStatusValidator = Joi.object({
  status: Joi.string().valid("active", "inactive").required(),
});

export const brandIdValidator = Joi.object({
  brandId: Joi.number().integer().positive().required(),
  companyId: Joi.number().integer().positive().required(),
});
