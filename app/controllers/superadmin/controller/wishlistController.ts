import { Request, Response } from "express";
import {
  successResponse,
  errorResponse,
  requiredmessage,
  selectWithJoinsV2,
  getResult,
} from "../../../helper/index";

const getCompanyIdFromToken = (req: Request): number | null => {
  const id = (req as any).company?.companyId;
  return id ? Number(id) : null;
};

// Who saved which auction
export const getSavedAuctions = async (req: Request, res: Response) => {
  try {
    const companyId = getCompanyIdFromToken(req);
    if (!companyId) return requiredmessage(res, "Unauthorized.");

    const rows = await selectWithJoinsV2(
      "wishlist",
      [
        {
          table: "auction",
          alias: "a",
          onClause: { '"a"."auctionId"': { "=": '"wishlist"."auctionId"' } },
        },
        {
          table: "buyer",
          alias: "b",
          onClause: { '"b"."buyerId"': { "=": '"wishlist"."buyerId"' } },
        },
      ],
      { '"a"."companyId"': companyId, '"a"."delete"': 0, '"b"."delete"': 0 },
      [
        '"wishlist"."wishlistId"',
        '"wishlist"."created"',
        '"b"."buyerId"',
        '"b"."fullName"',
        '"b"."email"',
        '"b"."mobile"',
        '"a"."auctionId"',
        '"a"."auctionNo"',
        '"a"."year"',
        '"a"."brand"',
        '"a"."model"',
      ],
      [['"wishlist"."created"', "DESC"]],
      null,
      0,
    );

    return successResponse(res, rows, "Saved auctions fetched successfully.");
  } catch (error) {
    return errorResponse(res, "Failed to fetch saved auctions", error);
  }
};

// Save count per auction
export const getSaveCounts = async (req: Request, res: Response) => {
  try {
    const companyId = getCompanyIdFromToken(req);
    if (!companyId) return requiredmessage(res, "Unauthorized.");

    // companyId is a validated Number from the token, safe to interpolate
    const rows = await getResult(`
      SELECT a."auctionId", a."auctionNo", a."year", a."brand", a."model",
             COUNT(w."wishlistId")::int AS "saveCount"
      FROM "wishlist" w
      JOIN "auction" a ON a."auctionId" = w."auctionId"
      WHERE a."companyId" = ${Number(companyId)} AND a."delete" = 0
      GROUP BY a."auctionId", a."auctionNo", a."year", a."brand", a."model"
      ORDER BY "saveCount" DESC
    `);

    return successResponse(res, rows, "Save counts fetched successfully.");
  } catch (error) {
    return errorResponse(res, "Failed to fetch save counts", error);
  }
};
