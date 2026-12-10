import { Request, Response } from "express";
import db from "../../../models";
import { Op } from "sequelize";

const Buyer = db.buyer;

// 1. GET ALL BUYERS (For the Admin Table)
export const getAllBuyers = async (req: Request, res: Response) => {
  try {
    const { search, status } = req.query;

    // Build filter conditions
    let whereClause: any = { delete: 0 };

    if (status && status !== "all") {
      whereClause.status = status;
    }

    if (search) {
      whereClause[Op.or] = [
        { fullName: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
        { mobile: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const buyers = await Buyer.findAll({
      where: whereClause,
      order: [["buyerId", "DESC"]],
    });

    return res.status(200).json({ success: true, data: buyers });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// 2. UPDATE BUYER STATUS (Approve / Reject)
export const updateBuyerStatus = async (req: Request, res: Response) => {
  try {
    const { buyerId, status } = req.body;

    if (!["active", "blocked", "pending"].includes(status)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid status." });
    }

    const buyer = await Buyer.findOne({ where: { buyerId, delete: 0 } });
    if (!buyer) {
      return res
        .status(404)
        .json({ success: false, message: "Buyer not found." });
    }

    await buyer.update({ status, updated: new Date() });

    return res.status(200).json({
      success: true,
      message: `Buyer ${status === "active" ? "approved" : "rejected"} successfully.`,
      data: buyer,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
