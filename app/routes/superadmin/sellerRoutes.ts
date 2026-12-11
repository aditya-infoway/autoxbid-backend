import { Router } from "express";

import {
  createSeller,
  previewSellerCode,
  getAllSellers,
  getSellerById,
  updateSeller,
  deleteSeller,
  upload,
} from "../../controllers/superadmin/controller/sellerController";

import { checkCompanyToken } from "../../middleware/companyToken";

const router = Router();

router.use(checkCompanyToken);

// CREATE (multi-file)
router.post(
  "/create",
  upload.fields([
    { name: "panCard", maxCount: 1 },
    { name: "gstCertificate", maxCount: 1 },
    { name: "incorporation", maxCount: 1 },
    { name: "rbiCertificate", maxCount: 1 },
    { name: "authorizationLetter", maxCount: 1 },
    { name: "companyLogo", maxCount: 1 },
    { name: "otherDocument", maxCount: 1 },
  ]),
  createSeller,
);

router.get("/list", getAllSellers);
router.get("/preview-code", previewSellerCode);
router.get("/:sellerId", getSellerById);

router.put(
  "/update",
  upload.fields([
    { name: "panCard", maxCount: 1 },
    { name: "gstCertificate", maxCount: 1 },
    { name: "incorporation", maxCount: 1 },
    { name: "rbiCertificate", maxCount: 1 },
    { name: "authorizationLetter", maxCount: 1 },
    { name: "companyLogo", maxCount: 1 },
    { name: "otherDocument", maxCount: 1 },
  ]),
  updateSeller,
);

router.delete("/delete", deleteSeller);

export default router;
