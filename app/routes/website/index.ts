import { Application } from "express";

import buyerRoutes from "./buyerRoutes";

export default (app: Application) => {
  // specific paths pehle, general "/superadmin" sabse last
  app.use("/website/buyer", buyerRoutes);
};
