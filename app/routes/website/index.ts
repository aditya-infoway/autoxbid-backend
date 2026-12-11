import { Application } from "express";

import buyerRoutes from "./buyerRoutes";
import auctionRoutes from "./auctionRoutes";
import wishlistRoutes from "./wishlistRoutes";
import contactRoutes from "./contactRoutes";

export default (app: Application) => {
  // specific paths pehle, general "/superadmin" sabse last
  app.use("/website/buyer", buyerRoutes);
  app.use("/website/auction", auctionRoutes);
  app.use("/website/wishlist", wishlistRoutes);
  app.use("/website/contact", contactRoutes);
};
