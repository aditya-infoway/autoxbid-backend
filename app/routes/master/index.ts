import { Application } from "express";

import adminRoutes from "./admin.routes";

export default (app: Application) => {
  app.use("/master", adminRoutes);
  app.use("/master/company", require("./companyroutes").default);

};
