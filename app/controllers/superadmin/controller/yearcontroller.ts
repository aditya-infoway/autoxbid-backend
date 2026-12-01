import { Request, Response } from "express";
import { Op } from "sequelize";

import db from "../../../models";

const Year = db.year;
const Brand = db.brand;
const Model = db.model;

const isValidYear = (value: number) =>
  Number.isInteger(value) && value >= 1900 && value <= 2100;

// Brand aur Model check:
// - dono exist karein
// - model selected brand ka ho
// - needActive true ho to dono active hon
const checkBrandAndModel = async (
  brandId: number,
  modelId: number,
  needActive: boolean,
) => {
  const brand = await Brand.findOne({ where: { brandId, delete: 0 } });
  if (!brand) return "Brand not found.";

  const model = await Model.findOne({ where: { modelId, delete: 0 } });
  if (!model) return "Model not found.";

  if (Number(model.brandId) !== brandId) {
    return "Selected model does not belong to the selected brand.";
  }

  if (needActive) {
    if (brand.status !== "active") return "Selected brand is inactive.";
    if (model.status !== "active") return "Selected model is inactive.";
  }

  return null;
};

// CREATE YEAR
export const createYear = async (req: Request, res: Response) => {
  try {
    const { brandId, modelId, year, status } = req.body;

    const brandIdNum = Number(brandId);
    const modelIdNum = Number(modelId);
    const yearNum = Number(year);

    if (!brandIdNum || !modelIdNum || !yearNum) {
      return res.status(400).json({
        success: false,
        message: "Brand, model and year are required.",
      });
    }

    if (!isValidYear(yearNum)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 4 digit year.",
      });
    }

    const relationError = await checkBrandAndModel(
      brandIdNum,
      modelIdNum,
      true,
    );
    if (relationError) {
      return res
        .status(400)
        .json({ success: false, message: relationError });
    }

    // Same model ke andar same year nahi hona chahiye
    const existingYear = await Year.findOne({
      where: { modelId: modelIdNum, year: yearNum },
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
    const years = await Year.findAll({
      where: { delete: 0 },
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

    if (!Number.isInteger(yearId) || yearId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid year ID.",
      });
    }

    const year = await Year.findOne({
      where: { yearId, delete: 0 },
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
    const { yearId, brandId, modelId, year, status } = req.body;

    const brandIdNum = Number(brandId);
    const modelIdNum = Number(modelId);
    const yearNum = Number(year);

    if (!yearId || !brandIdNum || !modelIdNum || !yearNum) {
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
      where: { yearId: Number(yearId), delete: 0 },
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
      brandIdNum !== Number(record.brandId) ||
      modelIdNum !== Number(record.modelId);

    const relationError = await checkBrandAndModel(
      brandIdNum,
      modelIdNum,
      relationChanged,
    );
    if (relationError) {
      return res
        .status(400)
        .json({ success: false, message: relationError });
    }

    const duplicate = await Year.findOne({
      where: {
        yearId: { [Op.ne]: Number(yearId) },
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

    const year = await Year.findOne({
      where: { yearId, delete: 0 },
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
    const { status } = req.body;

    if (!["active", "inactive"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be active or inactive.",
      });
    }

    const year = await Year.findOne({
      where: { yearId, delete: 0 },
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