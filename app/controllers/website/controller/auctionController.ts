import { Request, Response } from "express";
import {
  successResponse,
  errorResponse,
  requiredmessage,
  selectWithJoinsV2,
  getBlobTempPublicUrl,
} from "../../../helper/index";

type Row = Record<string, any>;

const sellerJoin = [
  {
    table: "seller",
    alias: "s",
    onClause: { '"s"."sellerId"': { "=": '"auction"."sellerId"' } },
  },
];

const columns = [
  '"auction"."auctionId"',
  '"auction"."brand"',
  '"auction"."model"',
  '"auction"."year"',
  '"auction"."category"',
  '"auction"."yardCity"',
  '"auction"."yardState"',
  '"auction"."startingBid"',
  '"auction"."auctionStart"',
  '"auction"."auctionEnd"',
  '"auction"."images"',
  '"s"."companyName"',
  '"auction"."isSponsored"',
];

const toIso = (d: any) => (d ? new Date(d).toISOString() : null);

// Shapes a DB row into the frontend `Auction` type (minus currentBid for now)
export const mapAuction = (row: Row, status: "Live" | "Upcoming") => {
  const location = [row.yardCity, row.yardState].filter(Boolean).join(", ");
  const front = row.images?.front;

  return {
    id: row.auctionId,
    name: [row.year, row.brand, row.model].filter(Boolean).join(" "),
    brand: row.brand,
    type: row.category,
    company: row.companyName || "",
    location,
    startingBid: Number(row.startingBid) || 0,
    image: getBlobTempPublicUrl(front),
    status,
    endsAt: toIso(row.auctionEnd), // frontend countdown uses this
    isSponsored: Boolean(row.isSponsored),
    opensAt: status === "Upcoming" ? toIso(row.auctionStart) : undefined,
  };
};

const getLimit = (req: Request): number | null => {
  const n = Number(req.query.limit);
  return Number.isInteger(n) && n > 0 ? Math.min(n, 50) : null;
};

// -------------------- LIVE: start <= now < end --------------------
export const getLiveAuctions = async (req: Request, res: Response) => {
  try {
    const now = new Date().toISOString();

    const rows = await selectWithJoinsV2(
      "auction",
      sellerJoin,
      {
        '"auction"."delete"': 0,
        '"auction"."isSponsored"': false,
        '"auction"."auctionStart"': { "<=": now },
        '"auction"."auctionEnd"': { ">": now },
      },
      columns,
      [['"auction"."auctionEnd"', "ASC"]], // ending soonest first
      getLimit(req),
      0,
    );

    return successResponse(
      res,
      rows.map((r) => mapAuction(r, "Live")),
      "Live auctions fetched successfully.",
    );
  } catch (error) {
    return errorResponse(res, "Failed to fetch live auctions", error);
  }
};

// -------------------- UPCOMING: start > now --------------------
export const getUpcomingAuctions = async (req: Request, res: Response) => {
  try {
    const now = new Date().toISOString();

    const rows = await selectWithJoinsV2(
      "auction",
      sellerJoin,
      {
        '"auction"."delete"': 0,
        '"auction"."auctionStart"': { ">": now },
      },
      columns,
      [['"auction"."auctionStart"', "ASC"]], // opening soonest first
      getLimit(req),
      0,
    );

    return successResponse(
      res,
      rows.map((r) => mapAuction(r, "Upcoming")),
      "Upcoming auctions fetched successfully.",
    );
  } catch (error) {
    return errorResponse(res, "Failed to fetch upcoming auctions", error);
  }
};

// -------------------- DETAIL (public) --------------------
const detailColumns = [
  '"auction"."auctionId"',
  '"auction"."auctionNo"',
  '"auction"."category"',
  '"auction"."brand"',
  '"auction"."model"',
  '"auction"."year"',
  '"auction"."registrationState"',
  '"auction"."rtoCode"',
  '"auction"."fuelType"',
  '"auction"."transmission"',
  '"auction"."ownership"',
  '"auction"."kmDriven"',
  '"auction"."vehicleColor"',
  '"auction"."engineCapacity"',
  '"auction"."vehicleCondition"',
  '"auction"."insuranceStatus"',
  '"auction"."insuranceExpiry"',
  '"auction"."batteryCondition"',
  '"auction"."tyreCondition"',
  '"auction"."description"',
  '"auction"."yardCity"',
  '"auction"."yardState"',
  '"auction"."inspectionAvailable"',
  '"auction"."inspectionStartDate"',
  '"auction"."inspectionEndDate"',
  '"auction"."inspectionFrom"',
  '"auction"."inspectionTo"',
  '"auction"."images"',
  '"auction"."documents"',
  '"auction"."startingBid"',
  '"auction"."bidIncrement"',
  '"auction"."securityDeposit"',
  '"auction"."buyerFee"',
  '"auction"."gstRate"',
  '"auction"."paymentDeadline"',
  '"auction"."auctionType"',
  '"auction"."auctionStart"',
  '"auction"."auctionEnd"',
  '"auction"."autoExtension"',
  '"auction"."extensionMinutes"',
  '"auction"."terms"',
  '"auction"."maxExtensions"',
  '"s"."companyName"',
];

const url = (p?: string | null) => (p ? getBlobTempPublicUrl(p) : "");

const has = (v: any) => (Array.isArray(v) ? v.length > 0 : Boolean(v));

export const getAuctionDetail = async (req: Request, res: Response) => {
  try {
    // selectWithJoinsV2 builds raw SQL, so the id MUST be a validated integer
    const auctionId = Number(req.params.auctionId);
    if (!Number.isInteger(auctionId) || auctionId <= 0) {
      return requiredmessage(res, "Invalid auction id.");
    }

    const rows = await selectWithJoinsV2(
      "auction",
      sellerJoin,
      { '"auction"."auctionId"': auctionId, '"auction"."delete"': 0 },
      detailColumns,
    );
    if (!rows.length) return requiredmessage(res, "Auction not found.");

    const r = rows[0];
    const now = Date.now();
    const start = r.auctionStart ? new Date(r.auctionStart).getTime() : null;
    const end = r.auctionEnd ? new Date(r.auctionEnd).getTime() : null;
    const status =
      start && start > now ? "Upcoming" : end && end <= now ? "Ended" : "Live";

    const img = r.images || {};
    const images = {
      front: url(img.front),
      rear: url(img.rear),
      left: url(img.left),
      right: url(img.right),
      odometer: url(img.odometer),
      engine: url(img.engine),
      damage: url(img.damage),
      interior: (img.interior || []).map(url),
    };
    const gallery = [
      images.front,
      images.rear,
      images.left,
      images.right,
      ...images.interior,
      images.odometer,
      images.engine,
      images.damage,
    ].filter(Boolean);

    return successResponse(
      res,
      {
        id: r.auctionId,
        auctionNo: r.auctionNo,
        name: [r.year, r.brand, r.model].filter(Boolean).join(" "),
        status,
        company: r.companyName || "",
        location: [r.yardCity, r.yardState].filter(Boolean).join(", "),
        endsAt: toIso(r.auctionEnd),
        opensAt: toIso(r.auctionStart),
        images,
        gallery,
        vehicle: {
          category: r.category,
          brand: r.brand,
          model: r.model,
          year: r.year,
          registrationState: r.registrationState,
          rtoCode: r.rtoCode,
          fuelType: r.fuelType,
          transmission: r.transmission,
          ownership: r.ownership,
          kmDriven: r.kmDriven,
          color: r.vehicleColor,
          engineCapacity: r.engineCapacity,
          condition: r.vehicleCondition,
          insuranceStatus: r.insuranceStatus,
          insuranceExpiry: r.insuranceExpiry,
          batteryCondition: r.batteryCondition,
          tyreCondition: r.tyreCondition,
          description: r.description,
        },
        inspection: {
          available: r.inspectionAvailable,
          startDate: r.inspectionStartDate,
          endDate: r.inspectionEndDate,
          from: r.inspectionFrom,
          to: r.inspectionTo,
        },
        pricing: {
          startingBid: Number(r.startingBid) || 0,
          bidIncrement: Number(r.bidIncrement) || 0,
          securityDeposit: Number(r.securityDeposit) || 0,
          buyerFee: Number(r.buyerFee) || 0,
          gstRate: r.gstRate,
          paymentDeadline: r.paymentDeadline,
        },
        schedule: {
          auctionType: r.auctionType,
          autoExtension: r.autoExtension,
          extensionMinutes: r.extensionMinutes,
          maxExtensions: r.maxExtensions,
        },
        terms: r.terms,
        documents: {
          rcBook: has(r.documents?.rcBook),
          insurance: has(r.documents?.insurance),
          noc: has(r.documents?.noc),
          financeAuth: has(r.documents?.financeAuth),
          inspectionReports: has(r.documents?.inspectionReports),
          otherDocuments: has(r.documents?.otherDocuments),
        },
      },
      "Auction fetched successfully.",
    );
  } catch (error) {
    return errorResponse(res, "Failed to fetch auction", error);
  }
};

// Live + sponsored only
export const getSponsoredAuctions = async (req: Request, res: Response) => {
  try {
    const now = new Date().toISOString();
    const rows = await selectWithJoinsV2(
      "auction",
      sellerJoin,
      {
        '"auction"."delete"': 0,
        '"auction"."isSponsored"': true,
        '"auction"."auctionStart"': { "<=": now },
        '"auction"."auctionEnd"': { ">": now },
      },
      columns,
      [['"auction"."auctionEnd"', "ASC"]],
      getLimit(req),
      0,
    );
    return successResponse(
      res,
      rows.map((r) => mapAuction(r, "Live")),
      "Sponsored auctions fetched successfully.",
    );
  } catch (error) {
    return errorResponse(res, "Failed to fetch sponsored auctions", error);
  }
};
