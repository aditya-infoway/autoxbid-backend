import { Router } from "express";

import {
  createYear,
  getAllYears,
  getYearById,
  updateYear,
  deleteYear,
  updateYearStatus,
} from "../../controllers/superadmin/controller/yearcontroller";

import { checkCompanyToken } from "../../middleware/companyToken";

const router = Router();

router.use(checkCompanyToken);

// CREATE
router.post("/create", createYear);

// LIST
router.get("/list", getAllYears);

// SINGLE YEAR
router.get("/:yearId", getYearById);

// UPDATE
router.put("/update", updateYear);

// DELETE
router.delete("/delete", deleteYear);

// ACTIVE / INACTIVE
router.patch("/status/:yearId", updateYearStatus);

export default router;