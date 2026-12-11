import { Router } from "express";
import { checkCompanyToken } from "../../middleware/companyToken";
import {
  getSavedAuctions,
  getSaveCounts,
} from "../../controllers/superadmin/controller/wishlistController";

const router = Router();

router.use(checkCompanyToken);
router.get("/list", getSavedAuctions);
router.get("/counts", getSaveCounts);

export default router;
