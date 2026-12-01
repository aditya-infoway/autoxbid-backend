import { Router, Request, Response, NextFunction } from "express";

import { errorResponse } from "../../helper/index";
import * as company from "../../controllers/master/controller/companycontroller";
import * as companyvalidation from "../../controllers/master/validator/companyvalidator";
import adminToken from "../../middleware/adminToken"; // checktoken ki jagah

const routes = Router();

const validate = (schema: any) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const { error } = schema.validate(req.body);
    if (error) {
      const message = error.details.map((i: any) => i.message).join(",");
      errorResponse(res, message);
      return;
    }
    next();
  };
};

routes.use(adminToken);

routes.post(
  "/create",
  validate(companyvalidation.createCompany),
  company.createCompany,
);

routes.get("/list", company.getCompanyList);

export default routes; // app => app.use(...) wala export hata diya