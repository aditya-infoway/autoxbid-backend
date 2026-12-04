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
    max: 50,
    width: 20,
  },
  {
    key: "registrationState",
    header: "Registration State",
    kind: "text",
    max: 100,
  },
  { key: "rtoCode", header: "RTO Code", kind: "text", max: 20 },
  { key: "chassisNo", header: "Chassis No.", kind: "text", max: 50 },
  { key: "engineNo", header: "Engine No.", kind: "text", max: 50 },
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
    list: ["Manual", "Automatic", "AMT", "CVT", "DCT", "IMT"],
  },
  {
    key: "ownership",
    header: "Ownership",
    kind: "list",
    list: [
      "1st Owner",
      "2nd Owner",
      "3rd Owner",
      "4th Owner",
      "5th Owner & Above",
    ],
  },
  { key: "kmDriven", header: "KM Driven", kind: "intText" },
  { key: "vehicleColor", header: "Vehicle Color", kind: "text", max: 20 },
  { key: "engineCapacity", header: "Engine Capacity", kind: "text", max: 20 },
  {
    key: "vehicleCondition",
    header: "Vehicle Condition",
    kind: "list",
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
    list: ["Active", "Expired", "No Insurance"],
  },
  { key: "insuranceExpiry", header: "Insurance Expiry", kind: "date" },
  {
    key: "batteryCondition",
    header: "Battery Condition",
    kind: "list",
    list: [
      "Excellent",
      "Good",
      "Average",
      "Weak",
      "Needs Replacement",
      "Not Applicable",
    ],
  },
  {
    key: "tyreCondition",
    header: "Tyre Condition",
    kind: "list",
    list: [
      "New",
      "Excellent",
      "Good",
      "Average",
      "Worn Out",
      "Needs Replacement",
    ],
  },
  {
    key: "description",
    header: "Description",
    kind: "text",
    max: 2000,
    width: 30,
  },
  { key: "yardState", header: "Yard State", kind: "text", max: 100 },
  { key: "yardCity", header: "Yard City", kind: "text", max: 100 },
  { key: "yardName", header: "Yard Name", kind: "text", max: 255 },
  {
    key: "yardAddress",
    header: "Yard Address",
    kind: "text",
    max: 1000,
    width: 30,
  },
  {
    key: "yardContactPerson",
    header: "Yard Contact Person",
    kind: "text",
    max: 100,
  },
  {
    key: "yardContactNumber",
    header: "Yard Contact Number",
    kind: "text",
    max: 20,
  },
  {
    key: "inspectionAvailable",
    header: "Inspection Available",
    kind: "list",
    list: YES_NO,
  },
  { key: "inspectionStartDate", header: "Inspection Start Date", kind: "date" },
  { key: "inspectionEndDate", header: "Inspection End Date", kind: "date" },
  { key: "inspectionFrom", header: "Inspection From", kind: "time" },
  { key: "inspectionTo", header: "Inspection To", kind: "time" },
  { key: "startingBid", header: "Starting Bid", kind: "money", required: true },
  { key: "reservePrice", header: "Reserve Price", kind: "money" },
  { key: "bidIncrement", header: "Bid Increment", kind: "money" },
  { key: "securityDeposit", header: "Security Deposit", kind: "money" },
  { key: "buyerFee", header: "Buyer Fee", kind: "money" },
  {
    key: "gstRate",
    header: "GST Rate",
    kind: "list",
    list: ["0%", "5%", "12%", "18%", "28%"],
  },
  {
    key: "paymentDeadline",
    header: "Payment Deadline",
    kind: "list",
    list: ["Same Day", "3 Days", "1 Week"],
  },
  {
    key: "auctionType",
    header: "Auction Type",
    kind: "list",
    list: ["Open", "Closed"],
  },
  {
    key: "auctionStart",
    header: "Auction Start",
    kind: "datetime",
    required: true,
    width: 20,
  },
  { key: "auctionEnd", header: "Auction End", kind: "datetime", width: 20 },
  {
    key: "autoExtension",
    header: "Auto Extension",
    kind: "list",
    list: YES_NO,
  },
  { key: "extensionMinutes", header: "Extension Minutes", kind: "intText" },
  { key: "maxExtensions", header: "Max Extensions", kind: "intText" },
  { key: "terms", header: "Terms", kind: "text", max: 2000, width: 30 },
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
    vehicleColor: "White",
    engineCapacity: "1248 cc",
    vehicleCondition: "Good",
    insuranceStatus: "Active",
    insuranceExpiry: day(180),
    batteryCondition: "Good",
    tyreCondition: "Good",
    description: "Well maintained, single owner, service history available.",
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
    reservePrice: 500000,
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
    fuelType: "Petrol",
    transmission: "Automatic",
    ownership: "2nd Owner",
    kmDriven: 62000,
    vehicleColor: "Silver",
    vehicleCondition: "Average",
    insuranceStatus: "Expired",
    batteryCondition: "Average",
    tyreCondition: "Average",
    yardState: "Maharashtra",
    yardCity: "Pune",
    yardName: "XYZ Yard",
    inspectionAvailable: "No",
    startingBid: 300000,
    auctionType: "Open",
    auctionStart: day(10, 11),
    auctionEnd: day(12, 17),
    autoExtension: "No",
  },
];
