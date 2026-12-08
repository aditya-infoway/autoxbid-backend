export type ColumnKind =
  | "text"
  | "list"
  | "money"
  | "intText"
  | "date"
  | "datetime"
  | "time"
  | "seller"
  | "category"
  | "brand"
  | "model"
  | "year";

export interface ImportColumn {
  key: string;
  header: string;
  kind: ColumnKind;
  required?: boolean;
  list?: string[];
  max?: number;
  width?: number;
  pattern?: RegExp; // text format rule (same as the Create form)
  hint?: string; // shown in "How to fix" when the pattern fails
  maxDigits?: number; // intText only
}

export const MAX_IMPORT_ROWS = 1000;

const YES_NO = ["Yes", "No"];

export const AUCTION_IMPORT_COLUMNS: ImportColumn[] = [
  {
    key: "seller",
    header: "Seller",
    kind: "seller",
    required: true,
    width: 28,
  },
  {
    key: "category",
    header: "Category",
    kind: "category",
    required: true,
    width: 20,
  },
  { key: "brand", header: "Brand", kind: "brand", required: true, width: 20 },
  { key: "model", header: "Model", kind: "model", required: true, width: 20 },
  { key: "year", header: "Year", kind: "year", required: true, width: 10 },
  {
    key: "registrationNo",
    header: "Registration No.",
    kind: "text",
    required: true,
    max: 15,
    pattern: /^[A-Z0-9 -]{5,15}$/i,
    hint: "5 to 15 letters, numbers, spaces or hyphens",
    width: 20,
  },
  {
    key: "registrationState",
    header: "Registration State",
    kind: "text",
    required: true,
    max: 100,
  },
  {
    key: "rtoCode",
    header: "RTO Code",
    kind: "text",
    required: true,
    max: 8,
    pattern: /^[A-Z0-9 -]{2,8}$/i,
    hint: "2 to 8 letters or numbers",
  },
  {
    key: "chassisNo",
    header: "Chassis No.",
    kind: "text",
    required: true,
    max: 25,
    pattern: /^[A-Z0-9-]{5,25}$/i,
    hint: "5 to 25 letters, numbers or hyphens",
  },
  {
    key: "engineNo",
    header: "Engine No.",
    kind: "text",
    required: true,
    max: 25,
    pattern: /^[A-Z0-9-]{5,25}$/i,
    hint: "5 to 25 letters, numbers or hyphens",
  },
  {
    key: "fuelType",
    header: "Fuel Type",
    kind: "list",
    required: true,
    list: ["Petrol", "Diesel", "CNG", "LPG", "EV", "Hybrid"],
  },
  {
    key: "transmission",
    header: "Transmission",
    kind: "list",
    required: true,
    list: ["Manual", "Automatic", "AMT", "CVT", "DCT", "IMT"],
  },
  {
    key: "ownership",
    header: "Ownership",
    kind: "list",
    required: true,
    list: [
      "1st Owner",
      "2nd Owner",
      "3rd Owner",
      "4th Owner",
      "5th Owner & Above",
    ],
  },
  {
    key: "kmDriven",
    header: "KM Driven",
    kind: "intText",
    required: true,
    maxDigits: 7,
  },
  {
    key: "vehicleCondition",
    header: "Vehicle Condition",
    kind: "list",
    required: true,
    list: [
      "Excellent",
      "Good",
      "Average",
      "Poor",
      "Accident Damaged",
      "Non-Running",
    ],
  },
  {
    key: "insuranceStatus",
    header: "Insurance Status",
    kind: "list",
    required: true,
    list: ["Active", "Expired", "No Insurance"],
  },
  // required when Insurance Status is Active or Expired
  { key: "insuranceExpiry", header: "Insurance Expiry", kind: "date" },
  {
    key: "yardState",
    header: "Yard State",
    kind: "text",
    required: true,
    max: 100,
  },
  {
    key: "yardCity",
    header: "Yard City",
    kind: "text",
    required: true,
    max: 100,
  },
  {
    key: "yardName",
    header: "Yard Name",
    kind: "text",
    required: true,
    max: 255,
  },
  {
    key: "yardAddress",
    header: "Yard Address",
    kind: "text",
    required: true,
    max: 1000,
    width: 30,
  },
  {
    key: "yardContactPerson",
    header: "Yard Contact Person",
    kind: "text",
    required: true,
    max: 100,
  },
  {
    key: "yardContactNumber",
    header: "Yard Contact Number",
    kind: "text",
    required: true,
    max: 10,
    pattern: /^[6-9]\d{9}$/,
    hint: "a 10-digit mobile number starting with 6, 7, 8 or 9",
  },
  {
    key: "inspectionAvailable",
    header: "Inspection Available",
    kind: "list",
    required: true,
    list: YES_NO,
  },
  // the next four are required when Inspection Available is Yes
  { key: "inspectionStartDate", header: "Inspection Start Date", kind: "date" },
  { key: "inspectionEndDate", header: "Inspection End Date", kind: "date" },
  { key: "inspectionFrom", header: "Inspection From", kind: "time" },
  { key: "inspectionTo", header: "Inspection To", kind: "time" },
  { key: "startingBid", header: "Starting Bid", kind: "money", required: true },
  {
    key: "bidIncrement",
    header: "Bid Increment",
    kind: "money",
    required: true,
  },
  {
    key: "securityDeposit",
    header: "Security Deposit",
    kind: "money",
    required: true,
  },
  { key: "buyerFee", header: "Buyer Fee", kind: "money", required: true },
  {
    key: "gstRate",
    header: "GST Rate",
    kind: "list",
    required: true,
    list: ["0%", "5%", "12%", "18%", "28%"],
  },
  {
    key: "paymentDeadline",
    header: "Payment Deadline",
    kind: "list",
    required: true,
    list: ["Same Day", "3 Days", "1 Week"],
  },
  {
    key: "auctionType",
    header: "Auction Type",
    kind: "list",
    required: true,
    list: ["Open", "Closed"],
  },
  {
    key: "auctionStart",
    header: "Auction Start",
    kind: "datetime",
    required: true,
    width: 20,
  },
  {
    key: "auctionEnd",
    header: "Auction End",
    kind: "datetime",
    required: true,
    width: 20,
  },
  {
    key: "autoExtension",
    header: "Auto Extension",
    kind: "list",
    required: true,
    list: YES_NO,
  },
  // the next two are required when Auto Extension is Yes
  { key: "extensionMinutes", header: "Extension Minutes", kind: "intText" },
  { key: "maxExtensions", header: "Max Extensions", kind: "intText" },
  {
    key: "terms",
    header: "Terms",
    kind: "text",
    required: true,
    max: 2000,
    width: 30,
  },
];

export const SAMPLE_PREFIX = "SAMPLE-";

// Date written so Excel shows exactly these local values (importer reads UTC parts)
const day = (offset: number, h = 0, m = 0) => {
  const n = new Date();
  return new Date(
    Date.UTC(n.getFullYear(), n.getMonth(), n.getDate() + offset, h, m),
  );
};
const hm = (h: number, m = 0) => (h * 60 + m) / 1440;

// Seller / Category / Brand / Model / Year are filled from the DB in the controller

export const getSampleValues = (): Record<string, any>[] => [
  {
    registrationNo: `${SAMPLE_PREFIX}GJ05AB1234`,
    registrationState: "Gujarat",
    rtoCode: "GJ05",
    chassisNo: "MA3EJC1S123456789",
    engineNo: "K12MN1234567",
    fuelType: "Diesel",
    transmission: "Manual",
    ownership: "1st Owner",
    kmDriven: 45000,
    vehicleCondition: "Good",
    insuranceStatus: "Active",
    insuranceExpiry: day(180),
    yardState: "Gujarat",
    yardCity: "Surat",
    yardName: "ABC Auto Yard",
    yardAddress: "Plot 12, GIDC, Sachin, Surat",
    yardContactPerson: "Ramesh Patel",
    yardContactNumber: "9876543210",
    inspectionAvailable: "Yes",
    inspectionStartDate: day(2),
    inspectionEndDate: day(4),
    inspectionFrom: hm(10),
    inspectionTo: hm(17),
    startingBid: 450000,
    bidIncrement: 5000,
    securityDeposit: 25000,
    buyerFee: 5000,
    gstRate: "18%",
    paymentDeadline: "3 Days",
    auctionType: "Open",
    auctionStart: day(7, 10),
    auctionEnd: day(9, 18),
    autoExtension: "Yes",
    extensionMinutes: 5,
    maxExtensions: 3,
    terms: "Sold as is where is. Payment within the deadline.",
  },
  {
    registrationNo: `${SAMPLE_PREFIX}MH12CD5678`,
    registrationState: "Maharashtra",
    rtoCode: "MH12",
    chassisNo: "MA3EJC1S987654321",
    engineNo: "K12MN7654321",
    fuelType: "Petrol",
    transmission: "Automatic",
    ownership: "2nd Owner",
    kmDriven: 62000,
    vehicleCondition: "Average",
    insuranceStatus: "No Insurance",
    yardState: "Maharashtra",
    yardCity: "Pune",
    yardName: "XYZ Yard",
    yardAddress: "Survey 45, Hinjewadi, Pune",
    yardContactPerson: "Suresh Shah",
    yardContactNumber: "9123456780",
    inspectionAvailable: "No",
    startingBid: 300000,
    bidIncrement: 3000,
    securityDeposit: 15000,
    buyerFee: 3000,
    gstRate: "18%",
    paymentDeadline: "1 Week",
    auctionType: "Open",
    auctionStart: day(10, 11),
    auctionEnd: day(12, 17),
    autoExtension: "No",
    terms: "Sold as is where is.",
  },
];
