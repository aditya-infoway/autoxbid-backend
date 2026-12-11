import { Request, Response } from "express";
import db from "../../../models";
import { createUploader } from "../../../middleware/upload";
import {
  successResponse,
  errorResponse,
  requiredmessage,
  selectWithJoins,
  saveModel,
  updateModel,
  selectWithJoinsV2,
} from "../../../helper/index";

const Auction = db.auction;

export const upload = createUploader("auction");

const getCompanyIdFromToken = (req: Request): number | null => {
  const id = (req as any).company?.companyId;
  return id ? Number(id) : null;
};

const cleanBody = (body: Record<string, any>) => {
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(body)) {
    out[k] =
      v === "" || v === "Invalid date" || v === "undefined" || v === "null"
        ? null
        : v;
  }
  return out;
};

const toBool = (v: any) => v === true || v === "true" || v === "1" || v === 1;

// -------------------- CREATE AUCTION --------------------
export const createAuction = async (req: Request, res: Response) => {
  try {
    const companyId = getCompanyIdFromToken(req);
    if (!companyId) return requiredmessage(res, "Unauthorized.");

    const sellerId = req.body.sellerId;
    if (!sellerId)
      return requiredmessage(res, "Seller ID is required (Step 1).");

    const files = req.files as
      | { [fieldname: string]: Express.Multer.File[] }
      | undefined;

    const getPath = (field: string) =>
      files?.[field]?.[0] ? `auction/${files[field][0].filename}` : null;
    const getArrayPaths = (field: string) =>
      files?.[field]?.map((f) => `auction/${f.filename}`) || [];

    // Build JSON objects from uploaded files
    const imagesObj = {
      front: getPath("front"),
      rear: getPath("rear"),
      left: getPath("left"),
      right: getPath("right"),
      odometer: getPath("odometer"),
      engine: getPath("engine"),
      damage: getPath("damage"),
      interior: getArrayPaths("interior"),
    };

    const documentsObj = {
      rcBook: getPath("rcBook"),
      insurance: getPath("insurance"),
      noc: getPath("noc"),
      financeAuth: getPath("financeAuth"),
      inspectionReports: getArrayPaths("inspectionReports"),
      otherDocuments: getArrayPaths("otherDocuments"),
    };

    // Generate Auction No (per company)
    const lastAuction = await Auction.findOne({
      where: { companyId },
      order: [["auctionId", "DESC"]],
    });
    let nextNumber = 1;
    if (lastAuction && lastAuction.auctionNo) {
      const lastNum = parseInt(lastAuction.auctionNo.replace("AUC", ""), 10);
      if (!isNaN(lastNum)) nextNumber = lastNum + 1;
    }
    const auctionNo = `AUC${String(nextNumber).padStart(4, "0")}`;

    const payload = {
      ...cleanBody(req.body),
      companyId,
      sellerId,
      auctionNo,
      images: imagesObj,
      documents: documentsObj,
      status: req.body.status || "draft",
      isSponsored: toBool(req.body.isSponsored),
      created: new Date(),
      updated: new Date(),
    };

    const result: any = await saveModel("auction", payload);
    return successResponse(
      res,
      { auctionId: result.auctionId, auctionNo },
      "Auction saved successfully.",
    );
  } catch (error) {
    return errorResponse(res, "Failed to create auction", error);
  }
};

export const getAllAuctions = async (req: Request, res: Response) => {
  try {
    const companyId = getCompanyIdFromToken(req);
    if (!companyId) return requiredmessage(res, "Unauthorized.");

    const tableName = "auction";
    const joinTables = [
      {
        table: "seller",
        alias: "s",
        onClause: {
          '"s"."sellerId"': { "=": '"auction"."sellerId"' },
        },
      },
    ];

    const whereClause = {
      '"auction"."companyId"': companyId,
      '"auction"."delete"': 0,
    };

    const attributes = [
      '"auction"."auctionId"',
      '"auction"."auctionNo"',
      '"auction"."sellerId"',
      '"s"."companyName"', // <-- This is the magic fix
      '"auction"."year"', // <-- ADD THIS
      '"auction"."fuelType"',
      '"auction"."brand"',
      '"auction"."model"',
      '"auction"."registrationNo"',
      '"auction"."startingBid"',
      '"auction"."auctionStart"',
      '"auction"."status"',
      '"auction"."created"',
    ];

    const order: [string, string][] = [['"auction"."auctionId"', "DESC"]];

    const auctions = await selectWithJoinsV2(
      tableName,
      joinTables,
      whereClause,
      attributes,
      order,
      null,
      0,
    );

    return successResponse(res, auctions, "Auction list fetched successfully.");
  } catch (error) {
    return errorResponse(res, "Failed to fetch auctions", error);
  }
};

// -------------------- GET SINGLE AUCTION --------------------
export const getAuctionById = async (req: Request, res: Response) => {
  try {
    const companyId = getCompanyIdFromToken(req);
    if (!companyId) return requiredmessage(res, "Unauthorized.");

    const auctionId = req.params.auctionId;
    if (!auctionId) return requiredmessage(res, "Auction ID is required.");

    const rows: any[] = await selectWithJoins(
      "auction",
      [],
      { auctionId, companyId, delete: 0 },
      [
        "auctionId",
        "auctionNo",
        "sellerId",
        "category",
        "brand",
        "model",
        "year",
        "registrationNo",
        "registrationState",
        "rtoCode",
        "chassisNo",
        "engineNo",
        "fuelType",
        "transmission",
        "ownership",
        "kmDriven",
        "vehicleColor",
        "engineCapacity",
        "vehicleCondition",
        "insuranceStatus",
        "insuranceExpiry",
        "batteryCondition",
        "tyreCondition",
        "description",
        "yardState",
        "yardCity",
        "yardName",
        "yardAddress",
        "yardContactPerson",
        "yardContactNumber",
        "inspectionAvailable",
        "inspectionStartDate",
        "inspectionEndDate",
        "inspectionFrom",
        "inspectionTo",
        "images",
        "documents",
        "startingBid",
        "reservePrice",
        "bidIncrement",
        "securityDeposit",
        "buyerFee",
        "gstRate",
        "paymentDeadline",
        "auctionType",
        "auctionStart",
        "auctionEnd",
        "autoExtension",
        "extensionMinutes",
        "maxExtensions",
        "terms",
        "isSponsored",
        "status",
        "created",
        "updated",
      ],
    );

    if (rows.length === 0) return requiredmessage(res, "Auction not found.");

    return successResponse(res, rows[0], "Auction fetched successfully.");
  } catch (error) {
    return errorResponse(res, "Failed to fetch auction", error);
  }
};

// -------------------- UPDATE AUCTION --------------------
export const updateAuction = async (req: Request, res: Response) => {
  try {
    const companyId = getCompanyIdFromToken(req);
    if (!companyId) return requiredmessage(res, "Unauthorized.");

    const { auctionId } = req.body;
    if (!auctionId) return requiredmessage(res, "Auction ID is required.");

    const existing: any[] = await selectWithJoins(
      "auction",
      [],
      { auctionId, companyId, delete: 0 },
      ["auctionId", "images", "documents"],
    );
    if (existing.length === 0)
      return requiredmessage(res, "Auction not found.");

    const files = req.files as
      | { [fieldname: string]: Express.Multer.File[] }
      | undefined;
    const getPath = (field: string) =>
      files?.[field]?.[0] ? `auction/${files[field][0].filename}` : undefined;
    const getArrayPaths = (field: string) =>
      files?.[field]?.map((f) => `auction/${f.filename}`) || undefined;

    const currentImages = existing[0].images || {};
    const currentDocs = existing[0].documents || {};

    const updatePayload: any = {
      ...cleanBody(req.body),
      updated: new Date(),
    };

    if (req.body.isSponsored !== undefined) {
      updatePayload.isSponsored = toBool(req.body.isSponsored);
    }

    // Merge new files with existing JSON (only overwrite if a new file is uploaded)
    if (files) {
      updatePayload.images = {
        ...currentImages,
        front: getPath("front") || currentImages.front,
        rear: getPath("rear") || currentImages.rear,
        left: getPath("left") || currentImages.left,
        right: getPath("right") || currentImages.right,
        odometer: getPath("odometer") || currentImages.odometer,
        engine: getPath("engine") || currentImages.engine,
        damage: getPath("damage") || currentImages.damage,
        interior: getArrayPaths("interior") || currentImages.interior,
      };

      updatePayload.documents = {
        ...currentDocs,
        rcBook: getPath("rcBook") || currentDocs.rcBook,
        insurance: getPath("insurance") || currentDocs.insurance,
        noc: getPath("noc") || currentDocs.noc,
        financeAuth: getPath("financeAuth") || currentDocs.financeAuth,
        inspectionReports:
          getArrayPaths("inspectionReports") || currentDocs.inspectionReports,
        otherDocuments:
          getArrayPaths("otherDocuments") || currentDocs.otherDocuments,
      };
    }

    // Never allow these to be changed via the update API
    delete updatePayload.sellerId;
    delete updatePayload.auctionNo;
    delete updatePayload.companyId;

    await updateModel("auction", updatePayload, { auctionId, companyId });
    return successResponse(res, {}, "Auction updated successfully.");
  } catch (error) {
    return errorResponse(res, "Failed to update auction", error);
  }
};

// -------------------- DELETE AUCTION --------------------
export const deleteAuction = async (req: Request, res: Response) => {
  try {
    const companyId = getCompanyIdFromToken(req);
    if (!companyId) return requiredmessage(res, "Unauthorized.");

    const { auctionId } = req.body;
    if (!auctionId) return requiredmessage(res, "Auction ID is required.");

    const existing = await selectWithJoins(
      "auction",
      [],
      { auctionId, companyId, delete: 0 },
      ["auctionId"],
    );
    if (existing.length === 0)
      return requiredmessage(res, "Auction not found.");

    await updateModel(
      "auction",
      { delete: 1, updated: new Date() },
      { auctionId, companyId },
    );
    return successResponse(res, {}, "Auction deleted successfully.");
  } catch (error) {
    return errorResponse(res, "Failed to delete auction", error);
  }
};
