import Joi from "joi";

export const createModelValidator = Joi.object({
  brandId: Joi.number().integer().positive().required(),
  modelName: Joi.string().trim().min(1).max(150).required(),
  status: Joi.string().valid("active", "inactive").default("active"),
});

export const updateModelValidator = Joi.object({
  modelId: Joi.number().integer().positive().required(),
  brandId: Joi.number().integer().positive().required(),
  modelName: Joi.string().trim().min(1).max(150).required(),
  status: Joi.string().valid("active", "inactive").required(),
});

export const modelStatusValidator = Joi.object({
  status: Joi.string().valid("active", "inactive").required(),
});

export const modelIdValidator = Joi.object({
  modelId: Joi.number().integer().positive().required(),
});