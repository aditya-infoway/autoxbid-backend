import { Router } from "express";
import {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
  updateCategoryStatus,
} from "../../controllers/superadmin/controller/categorycontroller";

import { checkCompanyToken } from "../../middleware/companyToken";

const router = Router();

router.use(checkCompanyToken);

router.post("/create", createCategory);
router.get("/list", getAllCategories);
router.get("/:categoryId", getCategoryById);
router.put("/update", updateCategory);
router.delete("/delete", deleteCategory);
router.patch("/status/:categoryId", updateCategoryStatus);

export default router;
