import { Router } from "express";
import {
  createAuction,
  getAllAuctions,
  getAuctionById,
  updateAuction,
  deleteAuction,
  upload,
} from "../../controllers/superadmin/controller/auctionController";
import {
  downloadImportTemplate,
  importAuctions,
  uploadExcel,
} from "../../controllers/superadmin/controller/auctionImportController";
import { checkCompanyToken } from "../../middleware/companyToken";

const router = Router();

router.use(checkCompanyToken);

// Multipart fields for all possible uploads
const uploadFields = [
  { name: "front", maxCount: 1 },
  { name: "rear", maxCount: 1 },
  { name: "left", maxCount: 1 },
  { name: "right", maxCount: 1 },
  { name: "interior", maxCount: 50 }, // Up to 50 interior images
  { name: "odometer", maxCount: 1 },
  { name: "engine", maxCount: 1 },
  { name: "damage", maxCount: 1 },
  { name: "rcBook", maxCount: 1 },
  { name: "insurance", maxCount: 1 },
  { name: "noc", maxCount: 1 },
  { name: "financeAuth", maxCount: 1 },
  { name: "inspectionReports", maxCount: 10 },
  { name: "otherDocuments", maxCount: 10 },
  { name: "termsFile", maxCount: 1 },
];

router.post("/create", upload.fields(uploadFields as any), createAuction);
router.get("/list", getAllAuctions);
router.get("/import-template", downloadImportTemplate);
router.post("/import", uploadExcel, importAuctions);
router.get("/:auctionId", getAuctionById);
router.put("/update", upload.fields(uploadFields as any), updateAuction);
router.delete("/delete", deleteAuction);

export default router;
