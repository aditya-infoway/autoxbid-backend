import { Request, Response } from "express";
import { Op, fn, col, where } from "sequelize";
import path from "path";
import fs from "fs";

import db from "../../../models";
import { createUploader } from "../../../middleware/upload";

const Model = db.model;
const Brand = db.brand;
const Category = db.category;

const UPLOAD_ROOT = path.join(process.cwd(), "Uploadimages");
const MODEL_DIR = path.join(UPLOAD_ROOT, "model");

// Route me: upload.single("logo")
export const upload = createUploader("model");

// DB me ye path save hoga
const toLogoPath = (filename: string) => `/Uploadimages/model/${filename}`;

// Logo file delete (naya path + purana sirf-filename wala dono handle)
const deleteLogo = (logo: string | null | undefined) => {
  if (!logo) return;

  const name = path.basename(logo);
  const candidates = [path.join(MODEL_DIR, name), path.join(UPLOAD_ROOT, name)];

  for (const filePath of candidates) {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      break;
    }
  }
};

// Brand exist karta hai (aur needActive ho to active bhi) ya nahi
const checkChain = async (
  categoryId: number,
  brandId: number,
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

  if (Number(brand.categoryId) !== categoryId) {
    return "Selected brand does not belong to the selected category.";
  }

  if (needActive) {
    if (category.status !== "active") return "Selected category is inactive.";
    if (brand.status !== "active") return "Selected brand is inactive.";
  }
  return null;
};

// CREATE MODEL
export const createModel = async (req: Request, res: Response) => {
  try {
    const { companyId, categoryId, brandId, modelName, status } = req.body;
    const companyIdNum = Number(companyId);
    const categoryIdNum = Number(categoryId);
    const brandIdNum = Number(brandId);
    if (
      !companyIdNum ||
      !categoryIdNum ||
      !brandIdNum ||
      !modelName ||
      !modelName.trim()
    ) {
      if (req.file) deleteLogo(req.file.filename);

      return res.status(400).json({
        success: false,
        message: "Company, category, brand and model name are required.",
      });
    }

    const brandError = await checkChain(
      categoryIdNum,
      brandIdNum,
      companyIdNum,
      true,
    );
    if (brandError) {
      if (req.file) deleteLogo(req.file.filename);

      return res.status(400).json({ success: false, message: brandError });
    }

    // Same brand ke andar same model name nahi hona chahiye
    const existingModel = await Model.findOne({
      where: {
        companyId: companyIdNum,
        brandId: brandIdNum,
        [Op.and]: [
          where(fn("LOWER", col("modelName")), modelName.trim().toLowerCase()),
        ],
      },
    });

    if (existingModel && existingModel.delete === 0) {
      if (req.file) deleteLogo(req.file.filename);

      return res.status(400).json({
        success: false,
        message: "Model name already exists for this brand.",
      });
    }

    // Restore previously deleted model
    if (existingModel) {
      const oldLogo = existingModel.logo;

      await existingModel.update({
        companyId: companyIdNum,
        categoryId: categoryIdNum,
        modelName: modelName.trim(),
        logo: req.file ? toLogoPath(req.file.filename) : existingModel.logo,
        status: status || "active",
        delete: 0,
        updated: new Date(),
      });

      if (req.file && oldLogo) deleteLogo(oldLogo);

      return res.status(200).json({
        success: true,
        message: "Model created successfully.",
        data: existingModel,
      });
    }

    const model = await Model.create({
      companyId: companyIdNum,
      categoryId: categoryIdNum,
      brandId: brandIdNum,
      modelName: modelName.trim(),
      logo: req.file ? toLogoPath(req.file.filename) : null,
      status: status || "active",
      delete: 0,
      created: new Date(),
      updated: new Date(),
    });

    return res.status(201).json({
      success: true,
      message: "Model created successfully.",
      data: model,
    });
  } catch (error: any) {
    if (req.file) deleteLogo(req.file.filename);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to create model.",
    });
  }
};

// GET ALL MODELS
export const getAllModels = async (req: Request, res: Response) => {
  try {
    const companyId = Number(req.query.companyId);
    const brandId = req.query.brandId ? Number(req.query.brandId) : null;
    const categoryId = req.query.categoryId
      ? Number(req.query.categoryId)
      : null;

    if (!companyId) {
      return res
        .status(400)
        .json({ success: false, message: "Company ID is required." });
    }

    const where: any = {
      delete: 0,
      companyId,
    };

    if (brandId) {
      where.brandId = brandId;
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    const models = await Model.findAll({
      where,
      order: [["modelId", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      message: "Model list fetched successfully.",
      data: models,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch models.",
    });
  }
};

// GET SINGLE MODEL
export const getModelById = async (req: Request, res: Response) => {
  try {
    const modelId = Number(req.params.modelId);
    const companyId = Number(req.query.companyId);

    if (!Number.isInteger(modelId) || modelId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid model ID.",
      });
    }

    const model = await Model.findOne({
      where: { modelId, ...(companyId && { companyId }), delete: 0 },
    });

    if (!model) {
      return res.status(404).json({
        success: false,
        message: "Model not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Model fetched successfully.",
      data: model,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch model.",
    });
  }
};

// UPDATE MODEL
export const updateModel = async (req: Request, res: Response) => {
  try {
    const { modelId, companyId, categoryId, brandId, modelName, status } =
      req.body;

    if (
      !modelId ||
      !companyId ||
      !categoryId ||
      !brandId ||
      !modelName?.trim()
    ) {
      if (req.file) deleteLogo(req.file.filename);

      return res.status(400).json({
        success: false,
        message: "Model ID, brand and model name are required.",
      });
    }

    const model = await Model.findOne({
      where: {
        modelId: Number(modelId),
        companyId: Number(companyId),
        delete: 0,
      },
    });

    if (!model) {
      if (req.file) deleteLogo(req.file.filename);

      return res.status(404).json({
        success: false,
        message: "Model not found.",
      });
    }

    const brandIdNum = Number(brandId);
    const categoryIdNum = Number(categoryId);

    // Active check sirf tab jab brand badla ho
    // (table toggle me brand inactive ho tab bhi status update ho sake)
    const chainChanged =
      brandIdNum !== Number(model.brandId) ||
      categoryIdNum !== Number(model.categoryId);
    const brandError = await checkChain(
      categoryIdNum,
      brandIdNum,
      Number(companyId),
      chainChanged,
    );
    if (brandError) {
      if (req.file) deleteLogo(req.file.filename);

      return res.status(400).json({ success: false, message: brandError });
    }

    const existingModel = await Model.findOne({
      where: {
        modelId: { [Op.ne]: Number(modelId) },
        companyId: Number(companyId),
        brandId: brandIdNum,
        delete: 0,
        [Op.and]: [
          where(fn("LOWER", col("modelName")), modelName.trim().toLowerCase()),
        ],
      },
    });

    if (existingModel) {
      if (req.file) deleteLogo(req.file.filename);

      return res.status(400).json({
        success: false,
        message: "Model name already exists for this brand.",
      });
    }

    const oldLogo = model.logo;

    await model.update({
      categoryId: categoryIdNum,
      brandId: brandIdNum,
      modelName: modelName.trim(),
      status: status || model.status,
      logo: req.file ? toLogoPath(req.file.filename) : model.logo,
      updated: new Date(),
    });

    if (req.file && oldLogo) {
      deleteLogo(oldLogo);
    }

    return res.status(200).json({
      success: true,
      message: "Model updated successfully.",
      data: model,
    });
  } catch (error: any) {
    if (req.file) deleteLogo(req.file.filename);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update model.",
    });
  }
};

// DELETE MODEL (SOFT DELETE)
export const deleteModel = async (req: Request, res: Response) => {
  try {
    const modelId = Number(req.body.modelId);
    const companyId = Number(req.body.companyId);
    if (!companyId) {
      return res
        .status(400)
        .json({ success: false, message: "Company ID is required." });
    }

    const model = await Model.findOne({
      where: { modelId, companyId, delete: 0 },
    });

    if (!model) {
      return res.status(404).json({
        success: false,
        message: "Model not found.",
      });
    }

    await model.update({
      delete: 1,
      updated: new Date(),
    });

    return res.status(200).json({
      success: true,
      message: "Model deleted successfully.",
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to delete model.",
    });
  }
};

// SEPARATE ACTIVE / INACTIVE API
export const updateModelStatus = async (req: Request, res: Response) => {
  try {
    const modelId = Number(req.params.modelId);
    const { status, companyId } = req.body;

    if (!["active", "inactive"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be active or inactive.",
      });
    }

    const model = await Model.findOne({
      where: {
        modelId,
        ...(companyId && { companyId: Number(companyId) }),
        delete: 0,
      },
    });

    if (!model) {
      return res.status(404).json({
        success: false,
        message: "Model not found.",
      });
    }

    await model.update({
      status,
      updated: new Date(),
    });

    return res.status(200).json({
      success: true,
      message: `Model ${status === "active" ? "activated" : "deactivated"} successfully.`,
      data: model,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update model status.",
    });
  }
};
