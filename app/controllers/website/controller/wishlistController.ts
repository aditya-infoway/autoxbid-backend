import { Request, Response } from "express";
import db from "../../../models";
import {
  successResponse,
  errorResponse,
  requiredmessage,
  selectWithJoinsV2,
} from "../../../helper/index";
import { mapAuction } from "./auctionController";

const getBuyerId = (res: Response): number | null => {
  const id = Number(res.locals.buyer?.buyerId);
  return Number.isInteger(id) && id > 0 ? id : null;
};

const parseAuctionId = (v: any): number | null => {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : null;
};

// -------------------- LIST (saved auctions in card shape) --------------------
export const getWishlist = async (_req: Request, res: Response) => {
  try {
    const buyerId = getBuyerId(res);
    if (!buyerId) return requiredmessage(res, "Unauthorized.");

    const rows = await selectWithJoinsV2(
      "wishlist",
      [
        {
          table: "auction",
          alias: "a",
          onClause: { '"a"."auctionId"': { "=": '"wishlist"."auctionId"' } },
        },
        {
          table: "seller",
          alias: "s",
          onClause: { '"s"."sellerId"': { "=": '"a"."sellerId"' } },
        },
      ],
      { '"wishlist"."buyerId"': buyerId, '"a"."delete"': 0 },
      [
        '"a"."auctionId"',
        '"a"."brand"',
        '"a"."model"',
        '"a"."year"',
        '"a"."category"',
        '"a"."yardCity"',
        '"a"."yardState"',
        '"a"."startingBid"',
        '"a"."auctionStart"',
        '"a"."auctionEnd"',
        '"a"."images"',
        '"a"."isSponsored"',
        '"s"."companyName"',
      ],
      [['"wishlist"."created"', "DESC"]],
      null,
      0,
    );

    const now = Date.now();
    const items = rows
      .map((r) => {
        const start = r.auctionStart
          ? new Date(r.auctionStart).getTime()
          : null;
        const end = r.auctionEnd ? new Date(r.auctionEnd).getTime() : null;
        if (!end || end <= now) return null; // ended or no schedule: not shown
        return mapAuction(r, start && start > now ? "Upcoming" : "Live");
      })
      .filter(Boolean);

    return successResponse(res, items, "Wishlist fetched successfully.");
  } catch (error) {
    return errorResponse(res, "Failed to fetch wishlist", error);
  }
};

// -------------------- ADD (idempotent) --------------------
export const addToWishlist = async (req: Request, res: Response) => {
  try {
    const buyerId = getBuyerId(res);
    if (!buyerId) return requiredmessage(res, "Unauthorized.");

    const auctionId = parseAuctionId(req.body.auctionId);
    if (!auctionId) return requiredmessage(res, "Valid auctionId is required.");

    const auction = await db.auction.findOne({
      where: { auctionId, delete: 0 },
    });
    if (!auction) return requiredmessage(res, "Auction not found.");

    await db.wishlist.findOrCreate({
      where: { buyerId, auctionId },
      defaults: { buyerId, auctionId, created: new Date() },
    });

    return successResponse(res, { auctionId, saved: true }, "Saved.");
  } catch (error) {
    return errorResponse(res, "Failed to save auction", error);
  }
};

// -------------------- REMOVE (idempotent) --------------------
export const removeFromWishlist = async (req: Request, res: Response) => {
  try {
    const buyerId = getBuyerId(res);
    if (!buyerId) return requiredmessage(res, "Unauthorized.");

    const auctionId = parseAuctionId(req.body.auctionId);
    if (!auctionId) return requiredmessage(res, "Valid auctionId is required.");

    await db.wishlist.destroy({ where: { buyerId, auctionId } });
    return successResponse(res, { auctionId, saved: false }, "Removed.");
  } catch (error) {
    return errorResponse(res, "Failed to remove auction", error);
  }
};
