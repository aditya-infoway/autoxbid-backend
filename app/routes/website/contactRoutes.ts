import { Router } from "express";
import { submitEnquiry } from "../../controllers/website/controller/contactController";

const router = Router();
router.post("/submit", submitEnquiry);
export default router;
