import { Application } from "express";

import adminRoutes from "./admin.routes";
import companyRoutes from "./companyroutes";
import brandRoutes from "./brandroutes";
import modelRoutes from "./modelroutes";
import yearRoutes from "./yearroutes";
import variantRoutes from "./variantroutes";
import companyDetailsRoutes from "./companydetailsroutes";
import categoryRoutes from "./categoryroutes";
import sellerRoutes from "./sellerRoutes";
import auctionRoutes from "./auctionRoutes";
import buyerRoutes from "./buyerRoutes";
import wishlistRoutes from "./wishlistRoutes";
import contactEnquiryRoutes from "./contactEnquiryRoutes";

export default (app: Application) => {
  // specific paths pehle, general "/superadmin" sabse last
  app.use("/superadmin/company", companyRoutes);
  app.use("/superadmin/company-details", companyDetailsRoutes);
  app.use("/master/brand", brandRoutes);
  app.use("/master/model", modelRoutes);
  app.use("/master/year", yearRoutes);
  app.use("/master/variant", variantRoutes);
  app.use("/master/category", categoryRoutes);
  app.use("/master/seller", sellerRoutes);
  app.use("/master/auction", auctionRoutes);
  app.use("/superadmin/buyer", buyerRoutes);
  app.use("/master/wishlist", wishlistRoutes);
  app.use("/superadmin", adminRoutes);
  app.use("/master/enquiry", contactEnquiryRoutes);
};
