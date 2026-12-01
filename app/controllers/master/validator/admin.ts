import Joi from "joi";

export const login = Joi.object({
    email: Joi.string().email().required().messages({
        "string.empty": "Email ID is required",
        "string.email": "Please enter a valid email",
        "any.required": "Email ID is required",
    }),

    password: Joi.string().required().messages({
        "string.empty": "Password is required",
        "any.required": "Password is required",
    }),

});