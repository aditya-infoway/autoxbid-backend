import moment from "moment";
import { selectWithJoinsV2 } from "./index";

interface LastSellerRow {
  sellerCode: string;
}

/**
 * Generates a Seller Code like TCS2627001
 * - First 3 letters of companyName (padded with X if short)
 * - Financial Year short form (e.g. 2627 for 2026-2027)
 * - 3-digit running serial per company per FY
 */
export const generateSellerCode = async (
  companyId: number | string,
): Promise<string> => {
  // 1. Prefix from the logged-in company's profile name (companydetails)
  const profileRows = (await selectWithJoinsV2(
    "companydetails",
    [],
    {
      '"companydetails"."companyId"': companyId,
      '"companydetails"."delete"': 0,
    },
    ['"companydetails"."companyName"'],
    [['"companydetails"."companyDetailsId"', "ASC"]],
    1,
    0,
  )) as { companyName: string }[];

  const prefix = String(profileRows[0]?.companyName || "SEL")
    .replace(/[^a-zA-Z]/g, "")
    .substring(0, 3)
    .toUpperCase()
    .padEnd(3, "X");

  // 2. Financial year (April–March cycle, same as financialyear table)
  const now = moment();
  const fyStartYear = now.month() >= 3 ? now.year() : now.year() - 1; // month() is 0-indexed; 3 = April
  const fyEndYear = fyStartYear + 1;
  const fyShort = `${String(fyStartYear).slice(-2)}${String(fyEndYear).slice(-2)}`; // "2627"

  // 3. Find last seller for this company with this prefix+FY
  const rows = (await selectWithJoinsV2(
    "seller",
    [],
    {
      '"seller"."companyId"': companyId,
      '"seller"."sellerCode"': { LIKE: `${prefix}${fyShort}%` },
    },
    ['"seller"."sellerCode"'],
    [['"seller"."sellerId"', "DESC"]],
    1,
    0,
  )) as LastSellerRow[];

  let nextSerial = 1;
  if (rows.length > 0) {
    const last = rows[0].sellerCode;
    const lastSerial = parseInt(last.slice(-3), 10);
    if (!Number.isNaN(lastSerial)) nextSerial = lastSerial + 1;
  }

  return `${prefix}${fyShort}${String(nextSerial).padStart(3, "0")}`;
};
