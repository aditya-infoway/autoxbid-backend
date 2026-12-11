import { Request, Response } from "express";
import { Op, fn, col, where } from "sequelize";

import db from "../../../models";

const Category = db.category;

// CREATE CATEGORY
export const createCategory = async (req: Request, res: Response) => {
  try {
    const { categoryName, status, companyId } = req.body;

    if (!categoryName || !categoryName.trim()) {
      return res.status(400).json({
        success: false,
        message: "Category name is required.",
      });
    }

    if (!companyId) {
      return res.status(400).json({
        success: false,
        message: "Company ID is required.",
      });
    }

    const existingCategory = await Category.findOne({
      where: {
        companyId: Number(companyId),
        [Op.and]: [
          where(
            fn("LOWER", col("categoryName")),
            categoryName.trim().toLowerCase(),
          ),
        ],
      },
    });

    if (existingCategory && existingCategory.delete === 0) {
      return res.status(400).json({
        success: false,
        message: "Category name already exists.",
      });
    }

    // Restore previously deleted category
    if (existingCategory) {
      await existingCategory.update({
        categoryName: categoryName.trim(),
        status: status || "active",
        delete: 0,
        updated: new Date(),
      });

      return res.status(200).json({
        success: true,
        message: "Category created successfully.",
        data: existingCategory,
      });
    }

    const category = await Category.create({
      categoryName: categoryName.trim(),
      companyId: Number(companyId),
      status: status || "active",
      delete: 0,
      created: new Date(),
      updated: new Date(),
    });

    return res.status(201).json({
      success: true,
      message: "Category created successfully.",
      data: category,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to create category.",
    });
  }
};

// GET ALL CATEGORIES
export const getAllCategories = async (req: Request, res: Response) => {
  try {
    const companyId = Number(req.query.companyId);

    if (!companyId) {
      return res.status(400).json({
        success: false,
        message: "Company ID is required.",
      });
    }

    const categories = await Category.findAll({
      where: { delete: 0, companyId },
      order: [["categoryId", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      message: "Category list fetched successfully.",
      data: categories,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch categories.",
    });
  }
};

// GET SINGLE CATEGORY
export const getCategoryById = async (req: Request, res: Response) => {
  try {
    const categoryId = Number(req.params.categoryId);

    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    const category = await Category.findOne({
      where: { categoryId, delete: 0 },
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Category fetched successfully.",
      data: category,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch category.",
    });
  }
};

// UPDATE CATEGORY
export const updateCategory = async (req: Request, res: Response) => {
  try {
    const { categoryId, categoryName, status, companyId } = req.body;

    if (!categoryId || !categoryName?.trim() || !companyId) {
      return res.status(400).json({
        success: false,
        message: "Category ID, name and company ID are required.",
      });
    }

    const category = await Category.findOne({
      where: {
        categoryId: Number(categoryId),
        companyId: Number(companyId),
        delete: 0,
      },
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    const existingCategory = await Category.findOne({
      where: {
        categoryId: { [Op.ne]: Number(categoryId) },
        companyId: Number(companyId),
        delete: 0,
        [Op.and]: [
          where(
            fn("LOWER", col("categoryName")),
            categoryName.trim().toLowerCase(),
          ),
        ],
      },
    });

    if (existingCategory) {
      return res.status(400).json({
        success: false,
        message: "Category name already exists.",
      });
    }

    await category.update({
      categoryName: categoryName.trim(),
      status: status || category.status,
      updated: new Date(),
    });

    return res.status(200).json({
      success: true,
      message: "Category updated successfully.",
      data: category,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update category.",
    });
  }
};

// DELETE CATEGORY (SOFT DELETE)
export const deleteCategory = async (req: Request, res: Response) => {
  try {
    const categoryId = Number(req.body.categoryId);
    const companyId = Number(req.body.companyId);

    if (!categoryId || !companyId) {
      return res.status(400).json({
        success: false,
        message: "Category ID and company ID are required.",
      });
    }

    const category = await Category.findOne({
      where: { categoryId, companyId, delete: 0 },
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    await category.update({ delete: 1, updated: new Date() });

    return res.status(200).json({
      success: true,
      message: "Category deleted successfully.",
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to delete category.",
    });
  }
};

// SEPARATE ACTIVE / INACTIVE API
export const updateCategoryStatus = async (req: Request, res: Response) => {
  try {
    const categoryId = Number(req.params.categoryId);
    const { status } = req.body;

    if (!["active", "inactive"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be active or inactive.",
      });
    }

    const category = await Category.findOne({
      where: { categoryId, delete: 0 },
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    await category.update({ status, updated: new Date() });

    return res.status(200).json({
      success: true,
      message: `Category ${
        status === "active" ? "activated" : "deactivated"
      } successfully.`,
      data: category,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update category status.",
    });
  }
};
