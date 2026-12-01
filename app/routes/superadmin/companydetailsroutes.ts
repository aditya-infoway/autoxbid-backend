import { Router, Request, Response, NextFunction } from "express";
import { errorResponse } from "../../helper/index";
import * as companyDetails from "../../controllers/superadmin/controller/companydetailscontroller";
import { companyDetailsSchema } from "../../controllers/superadmin/validator/companydetailsvalidator";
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
routes.use(checkCompanyToken);

routes.post("/create", validate(companyDetailsSchema), companyDetails.createCompanyDetails);
routes.get("/financial-years", companyDetails.getFinancialYears);
routes.get("/", companyDetails.getCompanyDetails);

export default routes;