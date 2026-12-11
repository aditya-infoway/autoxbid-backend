import { Request, Response } from "express";
import { Op, fn, col, where } from "sequelize";
import path from "path";
import fs from "fs";

import db from "../../../models";
import { createUploader } from "../../../middleware/upload";

const Brand = db.brand;

const UPLOAD_ROOT = path.join(process.cwd(), "Uploadimages");
const BRAND_DIR = path.join(UPLOAD_ROOT, "brand");

export const upload = createUploader("brand");

const toLogoPath = (filename: string) => `/Uploadimages/brand/${filename}`;

const deleteLogo = (logo: string | null | undefined) => {
  if (!logo) return;
  const name = path.basename(logo);
  const candidates = [path.join(BRAND_DIR, name), path.join(UPLOAD_ROOT, name)];
  for (const filePath of candidates) {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      break;
    }
  }
};

// CREATE BRAND
export const createBrand = async (req: Request, res: Response) => {
  try {
    const { brandName, status, companyId, categoryId } = req.body;

    if (!brandName || !brandName.trim()) {
      if (req.file) deleteLogo(req.file.filename);
      return res
        .status(400)
        .json({ success: false, message: "Brand name is required." });
    }

    if (!companyId || !categoryId) {
      if (req.file) deleteLogo(req.file.filename);
      return res
        .status(400)
        .json({
          success: false,
          message: "Company ID and Category ID are required.",
        });
    }

    // Scope duplicate check by companyId
    const existingBrand = await Brand.findOne({
      where: {
        companyId: Number(companyId),
        [Op.and]: [
          where(fn("LOWER", col("brandName")), brandName.trim().toLowerCase()),
        ],
      },
    });

    if (existingBrand && existingBrand.delete === 0) {
      if (req.file) deleteLogo(req.file.filename);
      return res
        .status(400)
        .json({ success: false, message: "Brand name already exists." });
    }

    // Restore previously deleted brand
    if (existingBrand) {
      const oldLogo = existingBrand.logo;
      await existingBrand.update({
        brandName: brandName.trim(),
        categoryId: Number(categoryId), // Added
        companyId: Number(companyId), // Added
        logo: req.file ? toLogoPath(req.file.filename) : existingBrand.logo,
        status: status || "active",
        delete: 0,
        updated: new Date(),
      });

      if (req.file && oldLogo) deleteLogo(oldLogo);

      return res.status(200).json({
        success: true,
        message: "Brand created successfully.",
        data: existingBrand,
      });
    }

    const brand = await Brand.create({
      brandName: brandName.trim(),
      categoryId: Number(categoryId), // Added
      companyId: Number(companyId), // Added
      logo: req.file ? toLogoPath(req.file.filename) : null,
      status: status || "active",
      delete: 0,
      created: new Date(),
      updated: new Date(),
    });

    return res.status(201).json({
      success: true,
      message: "Brand created successfully.",
      data: brand,
    });
  } catch (error: any) {
    if (req.file) deleteLogo(req.file.filename);
    return res
      .status(500)
      .json({
        success: false,
        message: error.message || "Failed to create brand.",
      });
  }
};


// GET ALL BRANDS
export const getAllBrands = async (req: Request, res: Response) => {
  try {
    const companyId = Number(req.query.companyId);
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

    // Apply category filter only if provided
    if (categoryId) {
      where.categoryId = categoryId;
    }

    const brands = await Brand.findAll({
      where,
      order: [["brandId", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      message: "Brand list fetched successfully.",
      data: brands,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch brands.",
    });
  }
};

// GET SINGLE BRAND
export const getBrandById = async (req: Request, res: Response) => {
  try {
    const brandId = Number(req.params.brandId);
    const companyId = Number(req.query.companyId); // Optional check for security

    if (!Number.isInteger(brandId) || brandId <= 0) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid brand ID." });
    }

    const brand = await Brand.findOne({
      where: { brandId, ...(companyId && { companyId }), delete: 0 },
    });

    if (!brand) {
      return res
        .status(404)
        .json({ success: false, message: "Brand not found." });
    }

    return res
      .status(200)
      .json({
        success: true,
        message: "Brand fetched successfully.",
        data: brand,
      });
  } catch (error: any) {
    return res
      .status(500)
      .json({
        success: false,
        message: error.message || "Failed to fetch brand.",
      });
  }
};

// UPDATE BRAND
export const updateBrand = async (req: Request, res: Response) => {
  try {
    const { brandId, brandName, status, companyId, categoryId } = req.body;

    if (!brandId || !brandName?.trim() || !companyId || !categoryId) {
      if (req.file) deleteLogo(req.file.filename);
      return res
        .status(400)
        .json({
          success: false,
          message: "Brand ID, brand name, company, and category are required.",
        });
    }

    const brand = await Brand.findOne({
      where: {
        brandId: Number(brandId),
        companyId: Number(companyId),
        delete: 0,
      },
    });

    if (!brand) {
      if (req.file) deleteLogo(req.file.filename);
      return res
        .status(404)
        .json({ success: false, message: "Brand not found." });
    }

    // Scope duplicate check by companyId
    const existingBrand = await Brand.findOne({
      where: {
        brandId: { [Op.ne]: Number(brandId) },
        companyId: Number(companyId),
        delete: 0,
        [Op.and]: [
          where(fn("LOWER", col("brandName")), brandName.trim().toLowerCase()),
        ],
      },
    });

    if (existingBrand) {
      if (req.file) deleteLogo(req.file.filename);
      return res
        .status(400)
        .json({ success: false, message: "Brand name already exists." });
    }

    const oldLogo = brand.logo;
    await brand.update({
      brandName: brandName.trim(),
      categoryId: Number(categoryId), // Added
      status: status || brand.status,
      logo: req.file ? toLogoPath(req.file.filename) : brand.logo,
      updated: new Date(),
    });

    if (req.file && oldLogo) deleteLogo(oldLogo);

    return res
      .status(200)
      .json({
        success: true,
        message: "Brand updated successfully.",
        data: brand,
      });
  } catch (error: any) {
    if (req.file) deleteLogo(req.file.filename);
    return res
      .status(500)
      .json({
        success: false,
        message: error.message || "Failed to update brand.",
      });
  }
};

// DELETE BRAND (SOFT DELETE)
export const deleteBrand = async (req: Request, res: Response) => {
  try {
    const brandId = Number(req.body.brandId);
    const companyId = Number(req.body.companyId);

    if (!companyId) {
      return res
        .status(400)
        .json({ success: false, message: "Company ID is required." });
    }

    const brand = await Brand.findOne({
      where: { brandId, companyId, delete: 0 },
    });

    if (!brand) {
      return res
        .status(404)
        .json({ success: false, message: "Brand not found." });
    }

    await brand.update({ delete: 1, updated: new Date() });

    return res
      .status(200)
      .json({ success: true, message: "Brand deleted successfully." });
  } catch (error: any) {
    return res
      .status(500)
      .json({
        success: false,
        message: error.message || "Failed to delete brand.",
      });
  }
};

// SEPARATE ACTIVE / INACTIVE API
export const updateBrandStatus = async (req: Request, res: Response) => {
  try {
    const brandId = Number(req.params.brandId);
    const { status, companyId } = req.body;

    if (!["active", "inactive"].includes(status)) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Status must be active or inactive.",
        });
    }

    const brand = await Brand.findOne({
      where: { brandId, ...(companyId && { companyId }), delete: 0 },
    });

    if (!brand) {
      return res
        .status(404)
        .json({ success: false, message: "Brand not found." });
    }

    await brand.update({ status, updated: new Date() });

    return res.status(200).json({
      success: true,
      message: `Brand ${status === "active" ? "activated" : "deactivated"} successfully.`,
      data: brand,
    });
  } catch (error: any) {
    return res
      .status(500)
      .json({
        success: false,
        message: error.message || "Failed to update brand status.",
      });
  }
};
