import { Router } from "express";
import multer from "multer";
import {
  getAllBuyers,
  updateBuyerStatus,
} from "../../controllers/superadmin/controller/buyerController";
import { checkCompanyToken } from "../../middleware/companyToken";

const router = Router();
const upload = multer();

router.use(checkCompanyToken);

// LIST
router.get("/list", getAllBuyers);

// APPROVE / REJECT
// Add upload.none() here to parse the FormData
router.put("/status", upload.none(), updateBuyerStatus);

export default router;