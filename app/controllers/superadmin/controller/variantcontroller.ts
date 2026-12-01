import { Request, Response } from "express";
import { Op, fn, col, where } from "sequelize";
import path from "path";
import fs from "fs";

import db from "../../../models";
import { createUploader } from "../../../middleware/upload";

const Variant = db.variant;
const Brand = db.brand;
const Model = db.model;
const Year = db.year;
const Category = db.category;

const UPLOAD_ROOT = path.join(process.cwd(), "Uploadimages");
const VARIANT_DIR = path.join(UPLOAD_ROOT, "variant");

// Route me: upload.single("logo")
export const upload = createUploader("variant");

// DB me ye path save hoga
const toLogoPath = (filename: string) => `/Uploadimages/variant/${filename}`;

// Logo file delete (naya path + purana sirf-filename wala dono handle)
const deleteLogo = (logo: string | null | undefined) => {
  if (!logo) return;

  const name = path.basename(logo);
  const candidates = [
    path.join(VARIANT_DIR, name),
    path.join(UPLOAD_ROOT, name),
  ];

  for (const filePath of candidates) {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      break;
    }
  }
};

// Brand, Model, Year check:
// - teeno exist karein
// - model selected brand ka ho, year selected model ka ho
// - needActive true ho to teeno active hon
const checkRelation = async (
  categoryId: number,
  brandId: number,
  modelId: number,
  yearId: number,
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

  const year = await Year.findOne({ where: { yearId, companyId, delete: 0 } });
  if (!year) return "Year not found.";

  if (Number(brand.categoryId) !== categoryId) {
    return "Selected brand does not belong to the selected category.";
  }
  if (Number(model.brandId) !== brandId) {
    return "Selected model does not belong to the selected brand.";
  }
  if (Number(year.modelId) !== modelId) {
    return "Selected year does not belong to the selected model.";
  }

  if (needActive) {
    if (category.status !== "active") return "Selected category is inactive.";
    if (brand.status !== "active") return "Selected brand is inactive.";
    if (model.status !== "active") return "Selected model is inactive.";
    if (year.status !== "active") return "Selected year is inactive.";
  }
  return null;
};

// CREATE VARIANT
export const createVariant = async (req: Request, res: Response) => {
  try {
    const {
      companyId,
      categoryId,
      brandId,
      modelId,
      yearId,
      variantName,
      status,
    } = req.body;

    const companyIdNum = Number(companyId);
    const categoryIdNum = Number(categoryId);

    const brandIdNum = Number(brandId);
    const modelIdNum = Number(modelId);
    const yearIdNum = Number(yearId);

    if (
      !companyIdNum ||
      !categoryIdNum ||
      !brandIdNum ||
      !modelIdNum ||
      !yearIdNum ||
      !variantName ||
      !variantName.trim()
    ) {
      if (req.file) deleteLogo(req.file.filename);

      return res.status(400).json({
        success: false,
        message:
          "Company, category, brand, model, year and variant name are required.",
      });
    }

    const relationError = await checkRelation(
      categoryIdNum,
      brandIdNum,
      modelIdNum,
      yearIdNum,
      companyIdNum,
      true,
    );
    if (relationError) {
      if (req.file) deleteLogo(req.file.filename);

      return res.status(400).json({ success: false, message: relationError });
    }

    // Same year ke andar same variant name nahi hona chahiye
    const existingVariant = await Variant.findOne({
      where: {
        companyId: companyIdNum,
        yearId: yearIdNum,
        [Op.and]: [
          where(
            fn("LOWER", col("variantName")),
            variantName.trim().toLowerCase(),
          ),
        ],
      },
    });

    if (existingVariant && existingVariant.delete === 0) {
      if (req.file) deleteLogo(req.file.filename);

      return res.status(400).json({
        success: false,
        message: "Variant name already exists for this year.",
      });
    }

    // Restore previously deleted variant
    if (existingVariant) {
      const oldLogo = existingVariant.logo;

      await existingVariant.update({
        companyId: companyIdNum,
        categoryId: categoryIdNum,
        brandId: brandIdNum,
        modelId: modelIdNum,
        variantName: variantName.trim(),
        logo: req.file ? toLogoPath(req.file.filename) : existingVariant.logo,
        status: status || "active",
        delete: 0,
        updated: new Date(),
      });

      if (req.file && oldLogo) deleteLogo(oldLogo);

      return res.status(200).json({
        success: true,
        message: "Variant created successfully.",
        data: existingVariant,
      });
    }

    const variant = await Variant.create({
      companyId: companyIdNum,
      categoryId: categoryIdNum,
      brandId: brandIdNum,
      modelId: modelIdNum,
      yearId: yearIdNum,
      variantName: variantName.trim(),
      logo: req.file ? toLogoPath(req.file.filename) : null,
      status: status || "active",
      delete: 0,
      created: new Date(),
      updated: new Date(),
    });

    return res.status(201).json({
      success: true,
      message: "Variant created successfully.",
      data: variant,
    });
  } catch (error: any) {
    if (req.file) deleteLogo(req.file.filename);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to create variant.",
    });
  }
};

// GET ALL VARIANTS
export const getAllVariants = async (req: Request, res: Response) => {
  try {
    const companyId = Number(req.query.companyId);
    if (!companyId) {
      return res
        .status(400)
        .json({ success: false, message: "Company ID is required." });
    }
    const variants = await Variant.findAll({
      where: { delete: 0, companyId },
      order: [["variantId", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      message: "Variant list fetched successfully.",
      data: variants,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch variants.",
    });
  }
};

// GET SINGLE VARIANT
export const getVariantById = async (req: Request, res: Response) => {
  try {
    const variantId = Number(req.params.variantId);
    const companyId = Number(req.query.companyId);

    if (!Number.isInteger(variantId) || variantId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid variant ID.",
      });
    }

    const variant = await Variant.findOne({
      where: { variantId, ...(companyId && { companyId }), delete: 0 },
    });

    if (!variant) {
      return res.status(404).json({
        success: false,
        message: "Variant not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Variant fetched successfully.",
      data: variant,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch variant.",
    });
  }
};

// UPDATE VARIANT
export const updateVariant = async (req: Request, res: Response) => {
  try {
    const {
      variantId,
      companyId,
      categoryId,
      brandId,
      modelId,
      yearId,
      variantName,
      status,
    } = req.body;

    const companyIdNum = Number(companyId);
    const categoryIdNum = Number(categoryId);

    const brandIdNum = Number(brandId);
    const modelIdNum = Number(modelId);
    const yearIdNum = Number(yearId);

    if (
      !companyIdNum ||
      !categoryIdNum ||
      !variantId ||
      !brandIdNum ||
      !modelIdNum ||
      !yearIdNum ||
      !variantName?.trim()
    ) {
      if (req.file) deleteLogo(req.file.filename);

      return res.status(400).json({
        success: false,
        message:
          "Variant ID, brand, model, year and variant name are required.",
      });
    }

    const variant = await Variant.findOne({
      where: {
        variantId: Number(variantId),
        companyId: companyIdNum,
        delete: 0,
      },
    });

    if (!variant) {
      if (req.file) deleteLogo(req.file.filename);

      return res.status(404).json({
        success: false,
        message: "Variant not found.",
      });
    }

    // Active check sirf tab jab brand/model/year badla ho
    // (table toggle me parent inactive ho tab bhi status update ho sake)
    const relationChanged =
      categoryIdNum !== Number(variant.categoryId) ||
      brandIdNum !== Number(variant.brandId) ||
      modelIdNum !== Number(variant.modelId) ||
      yearIdNum !== Number(variant.yearId);

    const relationError = await checkRelation(
      categoryIdNum,
      brandIdNum,
      modelIdNum,
      yearIdNum,
      companyIdNum,
      relationChanged,
    );
    if (relationError) {
      if (req.file) deleteLogo(req.file.filename);

      return res.status(400).json({ success: false, message: relationError });
    }

    const duplicate = await Variant.findOne({
      where: {
        variantId: { [Op.ne]: Number(variantId) },
        companyId: companyIdNum,
        yearId: yearIdNum,
        delete: 0,
        [Op.and]: [
          where(
            fn("LOWER", col("variantName")),
            variantName.trim().toLowerCase(),
          ),
        ],
      },
    });

    if (duplicate) {
      if (req.file) deleteLogo(req.file.filename);

      return res.status(400).json({
        success: false,
        message: "Variant name already exists for this year.",
      });
    }

    const oldLogo = variant.logo;

    await variant.update({
      categoryId: categoryIdNum,
      brandId: brandIdNum,
      modelId: modelIdNum,
      yearId: yearIdNum,
      variantName: variantName.trim(),
      status: status || variant.status,
      logo: req.file ? toLogoPath(req.file.filename) : variant.logo,
      updated: new Date(),
    });

    if (req.file && oldLogo) {
      deleteLogo(oldLogo);
    }

    return res.status(200).json({
      success: true,
      message: "Variant updated successfully.",
      data: variant,
    });
  } catch (error: any) {
    if (req.file) deleteLogo(req.file.filename);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update variant.",
    });
  }
};

// DELETE VARIANT (SOFT DELETE)
export const deleteVariant = async (req: Request, res: Response) => {
  try {
    const variantId = Number(req.body.variantId);
    const companyId = Number(req.body.companyId);
    if (!companyId) {
      return res
        .status(400)
        .json({ success: false, message: "Company ID is required." });
    }

    const variant = await Variant.findOne({
      where: { variantId, companyId, delete: 0 },
    });

    if (!variant) {
      return res.status(404).json({
        success: false,
        message: "Variant not found.",
      });
    }

    await variant.update({
      delete: 1,
      updated: new Date(),
    });

    return res.status(200).json({
      success: true,
      message: "Variant deleted successfully.",
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to delete variant.",
    });
  }
};

// SEPARATE ACTIVE / INACTIVE API
export const updateVariantStatus = async (req: Request, res: Response) => {
  try {
    const variantId = Number(req.params.variantId);
    const { status, companyId } = req.body;

    if (!["active", "inactive"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be active or inactive.",
      });
    }

    const variant = await Variant.findOne({
      where: {
        variantId,
        ...(companyId && { companyId: Number(companyId) }),
        delete: 0,
      },
    });

    if (!variant) {
      return res.status(404).json({
        success: false,
        message: "Variant not found.",
      });
    }

    await variant.update({
      status,
      updated: new Date(),
    });

    return res.status(200).json({
      success: true,
      message: `Variant ${status === "active" ? "activated" : "deactivated"} successfully.`,
      data: variant,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update variant status.",
    });
  }
};
