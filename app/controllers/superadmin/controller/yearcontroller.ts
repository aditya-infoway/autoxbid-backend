import { Request, Response } from "express";
import { Op } from "sequelize";

import db from "../../../models";

const Year = db.year;
const Brand = db.brand;
const Model = db.model;
const Category = db.category;

const isValidYear = (value: number) =>
  Number.isInteger(value) && value >= 1900 && value <= 2100;

// Brand aur Model check:
// - dono exist karein
// - model selected brand ka ho
// - needActive true ho to dono active hon
const checkChain = async (
  categoryId: number,
  brandId: number,
  modelId: number,
  companyId: number,
  needActive: boolean,
) => {
  const category = await Category.findOne({
    where: { categoryId, companyId, delete: 0 },
  });
  if (!category) return "Category not found.";

  const brand = await Brand.findOne({
    where: { brandId, companyId, delete: 0 },
  });
  if (!brand) return "Brand not found.";

  const model = await Model.findOne({
    where: { modelId, companyId, delete: 0 },
  });
  if (!model) return "Model not found.";

  if (Number(brand.categoryId) !== categoryId) {
    return "Selected brand does not belong to the selected category.";
  }
  if (Number(model.brandId) !== brandId) {
    return "Selected model does not belong to the selected brand.";
  }

  if (needActive) {
    if (category.status !== "active") return "Selected category is inactive.";
    if (brand.status !== "active") return "Selected brand is inactive.";
    if (model.status !== "active") return "Selected model is inactive.";
  }
  return null;
};

// CREATE YEAR
export const createYear = async (req: Request, res: Response) => {
  try {
    const { companyId, categoryId, brandId, modelId, year, status } = req.body;

    const companyIdNum = Number(companyId);
    const categoryIdNum = Number(categoryId);

    const brandIdNum = Number(brandId);
    const modelIdNum = Number(modelId);
    const yearNum = Number(year);

    if (
      !companyIdNum ||
      !categoryIdNum ||
      !brandIdNum ||
      !modelIdNum ||
      !yearNum
    ) {
      return res.status(400).json({
        success: false,
        message: "Company, category, brand, model and year are required.",
      });
    }

    if (!isValidYear(yearNum)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 4 digit year.",
      });
    }

    const relationError = await checkChain(
      categoryIdNum,
      brandIdNum,
      modelIdNum,
      companyIdNum,
      true,
    );
    if (relationError) {
      return res.status(400).json({ success: false, message: relationError });
    }

    // Same model ke andar same year nahi hona chahiye
    const existingYear = await Year.findOne({
      where: { companyId: companyIdNum, modelId: modelIdNum, year: yearNum },
    });

    if (existingYear && existingYear.delete === 0) {
      return res.status(400).json({
        success: false,
        message: "This year already exists for the selected model.",
      });
    }

    // Restore previously deleted year
    if (existingYear) {
      await existingYear.update({
        companyId: companyIdNum,
        categoryId: categoryIdNum,
        brandId: brandIdNum,
        status: status || "active",
        delete: 0,
        updated: new Date(),
      });

      return res.status(200).json({
        success: true,
        message: "Year created successfully.",
        data: existingYear,
      });
    }

    const newYear = await Year.create({
      companyId: companyIdNum,
      categoryId: categoryIdNum,
      brandId: brandIdNum,
      modelId: modelIdNum,
      year: yearNum,
      status: status || "active",
      delete: 0,
      created: new Date(),
      updated: new Date(),
    });

    return res.status(201).json({
      success: true,
      message: "Year created successfully.",
      data: newYear,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to create year.",
    });
  }
};

// GET ALL YEARS
export const getAllYears = async (req: Request, res: Response) => {
  try {
    const companyId = Number(req.query.companyId);
    const modelId = req.query.modelId ? Number(req.query.modelId) : null;
    const brandId = req.query.brandId ? Number(req.query.brandId) : null;
    const categoryId = req.query.categoryId
      ? Number(req.query.categoryId)
      : null;

    if (!companyId) {
      return res.status(400).json({
        success: false,
        message: "Company ID is required.",
      });
    }

    const where: any = {
      delete: 0,
      companyId,
    };

    // Apply filters only if they are provided
    if (modelId) {
      where.modelId = modelId;
    }
    if (brandId) {
      where.brandId = brandId;
    }
    if (categoryId) {
      where.categoryId = categoryId;
    }

    const years = await Year.findAll({
      where,
      order: [["yearId", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      message: "Year list fetched successfully.",
      data: years,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch years.",
    });
  }
};

// GET SINGLE YEAR
export const getYearById = async (req: Request, res: Response) => {
  try {
    const yearId = Number(req.params.yearId);
    const companyId = Number(req.query.companyId);

    if (!Number.isInteger(yearId) || yearId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid year ID.",
      });
    }

    const year = await Year.findOne({
      where: { yearId, ...(companyId && { companyId }), delete: 0 },
    });

    if (!year) {
      return res.status(404).json({
        success: false,
        message: "Year not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Year fetched successfully.",
      data: year,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch year.",
    });
  }
};

// UPDATE YEAR
export const updateYear = async (req: Request, res: Response) => {
  try {
    const { yearId, companyId, categoryId, brandId, modelId, year, status } =
      req.body;

    const companyIdNum = Number(companyId);
    const categoryIdNum = Number(categoryId);

    const brandIdNum = Number(brandId);
    const modelIdNum = Number(modelId);
    const yearNum = Number(year);

    if (
      !yearId ||
      !companyIdNum ||
      !categoryIdNum ||
      !brandIdNum ||
      !modelIdNum ||
      !yearNum
    ) {
      return res.status(400).json({
        success: false,
        message: "Year ID, brand, model and year are required.",
      });
    }

    if (!isValidYear(yearNum)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 4 digit year.",
      });
    }

    const record = await Year.findOne({
      where: { yearId: Number(yearId), companyId: companyIdNum, delete: 0 },
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Year not found.",
      });
    }

    // Active check sirf tab jab brand ya model badla ho
    // (table toggle me brand/model inactive ho tab bhi status update ho sake)
    const relationChanged =
      categoryIdNum !== Number(record.categoryId) ||
      brandIdNum !== Number(record.brandId) ||
      modelIdNum !== Number(record.modelId);

    const relationError = await checkChain(
      categoryIdNum,
      brandIdNum,
      modelIdNum,
      companyIdNum,
      relationChanged,
    );
    if (relationError) {
      return res.status(400).json({ success: false, message: relationError });
    }

    const duplicate = await Year.findOne({
      where: {
        yearId: { [Op.ne]: Number(yearId) },
        companyId: companyIdNum,
        modelId: modelIdNum,
        year: yearNum,
        delete: 0,
      },
    });

    if (duplicate) {
      return res.status(400).json({
        success: false,
        message: "This year already exists for the selected model.",
      });
    }

    await record.update({
      categoryId: categoryIdNum,
      brandId: brandIdNum,
      modelId: modelIdNum,
      year: yearNum,
      status: status || record.status,
      updated: new Date(),
    });

    return res.status(200).json({
      success: true,
      message: "Year updated successfully.",
      data: record,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update year.",
    });
  }
};

// DELETE YEAR (SOFT DELETE)
export const deleteYear = async (req: Request, res: Response) => {
  try {
    const yearId = Number(req.body.yearId);
    const companyId = Number(req.body.companyId);
    if (!companyId) {
      return res
        .status(400)
        .json({ success: false, message: "Company ID is required." });
    }

    const year = await Year.findOne({
      where: { yearId, companyId, delete: 0 },
    });

    if (!year) {
      return res.status(404).json({
        success: false,
        message: "Year not found.",
      });
    }

    await year.update({
      delete: 1,
      updated: new Date(),
    });

    return res.status(200).json({
      success: true,
      message: "Year deleted successfully.",
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to delete year.",
    });
  }
};

// SEPARATE ACTIVE / INACTIVE API
export const updateYearStatus = async (req: Request, res: Response) => {
  try {
    const yearId = Number(req.params.yearId);
    const { status, companyId } = req.body;

    if (!["active", "inactive"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be active or inactive.",
      });
    }

    const year = await Year.findOne({
      where: {
        yearId,
        ...(companyId && { companyId: Number(companyId) }),
        delete: 0,
      },
    });

    if (!year) {
      return res.status(404).json({
        success: false,
        message: "Year not found.",
      });
    }

    await year.update({
      status,
      updated: new Date(),
    });

    return res.status(200).json({
      success: true,
      message: `Year ${status === "active" ? "activated" : "deactivated"} successfully.`,
      data: year,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update year status.",
    });
  }
};
