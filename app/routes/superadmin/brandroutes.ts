import { Router } from "express";

import {
  createBrand,
  getAllBrands,
  getBrandById,
  updateBrand,
  deleteBrand,
  updateBrandStatus,
  upload,
} from "../../controllers/superadmin/controller/brandcontroller";

// Same admin token middleware
import { checkCompanyToken } from "../../middleware/companyToken";

const router = Router();

// Apply token verification to all Brand APIs
router.use(checkCompanyToken);

// CREATE
router.post(
  "/create",
  upload.single("logo"),
  createBrand
);

// LIST
router.get("/list", getAllBrands);

// SINGLE BRAND
router.get("/:brandId", getBrandById);

// UPDATE
router.put(
  "/update",
  upload.single("logo"),
  updateBrand
);

// DELETE
router.delete("/delete", deleteBrand);

// ACTIVE / INACTIVE
router.patch("/status/:brandId", updateBrandStatus);

export default router;