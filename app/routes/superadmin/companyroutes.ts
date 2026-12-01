import { Router, Request, Response, NextFunction } from "express";
import { errorResponse } from "../../helper/index";
import * as company from "../../controllers/superadmin/controller/companycontroller";
import { companyLogin } from "../../controllers/superadmin/validator/companyvalidator";
import { checktoken } from "../../middleware/token";
import { checkCompanyToken } from "../../middleware/companyToken";

const routes = Router();

const validate = (schema: any) => (req: Request, res: Response, next: NextFunction): void => {
  const { error } = schema.validate(req.body);
  if (error) {
    errorResponse(res, error.details.map((i: any) => i.message).join(","));
    return;
  }
  next();
};

routes.use(checktoken);

routes.post("/login", validate(companyLogin), company.companyLogin);

routes.use(checkCompanyToken);
routes.get("/profile", company.getProfile);

export default routes;