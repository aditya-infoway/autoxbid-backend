import Joi from "joi";

export const createYearValidator = Joi.object({
  brandId: Joi.number().integer().positive().required(),
  modelId: Joi.number().integer().positive().required(),
  year: Joi.number().integer().min(1900).max(2100).required(),
  status: Joi.string().valid("active", "inactive").default("active"),
});

export const updateYearValidator = Joi.object({
  yearId: Joi.number().integer().positive().required(),
  brandId: Joi.number().integer().positive().required(),
  modelId: Joi.number().integer().positive().required(),
  year: Joi.number().integer().min(1900).max(2100).required(),
  status: Joi.string().valid("active", "inactive").required(),
});

export const yearStatusValidator = Joi.object({
  status: Joi.string().valid("active", "inactive").required(),
});

export const yearIdValidator = Joi.object({
  yearId: Joi.number().integer().positive().required(),
});