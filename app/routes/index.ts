import { Application } from "express";

import superadmin from "./superadmin";
import master from "./master";
import website from "./website";
// Future imports
// import security from "./security";
// import saleExecutive from "./saleexecutive";
// import hr from "./hr";
// import storeManager from "./storemanager";
// import contractor from "./contractor";
// import employee from "./employee";
// import cutting from "./cutting";

export default (app: Application) => {
  superadmin(app);
  master(app);
  website(app);
  // Future modules
  // security(app);
  // saleExecutive(app);
  // hr(app);
  // storeManager(app);
  // contractor(app);
  // employee(app);
  // cutting(app);
};
