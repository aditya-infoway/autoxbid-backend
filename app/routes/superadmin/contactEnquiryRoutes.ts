import { Router } from "express";
import { checkCompanyToken } from "../../middleware/companyToken";
import {
  getEnquiries,
  updateEnquiryStatus,
  deleteEnquiry,
} from "../../controllers/superadmin/controller/contactEnquiryController";

const router = Router();
router.use(checkCompanyToken);
router.get("/list", getEnquiries);
router.put("/status", updateEnquiryStatus);
router.delete("/delete", deleteEnquiry);
export default router;
