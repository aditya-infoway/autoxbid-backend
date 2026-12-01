import { Router } from "express";

import {
  createVariant,
  getAllVariants,
  getVariantById,
  updateVariant,
  deleteVariant,
  updateVariantStatus,
  upload,
} from "../../controllers/superadmin/controller/variantcontroller";

import { checkCompanyToken } from "../../middleware/companyToken";

const router = Router();

router.use(checkCompanyToken);

// CREATE
router.post("/create", upload.single("logo"), createVariant);

// LIST
router.get("/list", getAllVariants);

// SINGLE VARIANT
router.get("/:variantId", getVariantById);

// UPDATE
router.put("/update", upload.single("logo"), updateVariant);

// DELETE
router.delete("/delete", deleteVariant);

// ACTIVE / INACTIVE
router.patch("/status/:variantId", updateVariantStatus);

export default router;