import { Application } from "express";

import buyerRoutes from "./buyerRoutes";
import auctionRoutes from "./auctionRoutes";

export default (app: Application) => {
  // specific paths pehle, general "/superadmin" sabse last
  app.use("/website/buyer", buyerRoutes);
  app.use("/website/auction", auctionRoutes);
};
