import { Router } from "express";

import {
  createModel,
  getAllModels,
  getModelById,
  updateModel,
  deleteModel,
  updateModelStatus,
  upload,
} from "../../controllers/superadmin/controller/modelcontroller";

import { checkCompanyToken } from "../../middleware/companyToken";

const router = Router();

router.use(checkCompanyToken);

// CREATE
router.post("/create", upload.single("logo"), createModel);

// LIST
router.get("/list", getAllModels);

// SINGLE MODEL
router.get("/:modelId", getModelById);

// UPDATE
router.put("/update", upload.single("logo"), updateModel);

// DELETE
router.delete("/delete", deleteModel);

// ACTIVE / INACTIVE
router.patch("/status/:modelId", updateModelStatus);

export default router;