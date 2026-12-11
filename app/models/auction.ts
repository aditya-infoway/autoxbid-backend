import { DataTypes, Sequelize, ModelAttributes, ModelOptions } from "sequelize";

export default (sequelize: Sequelize) => {
  const attributes: ModelAttributes = {
    auctionId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true,
      autoIncrement: true,
      field: "auctionId",
    },
    companyId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "companyId",
      comment: "The logged-in company creating the auction",
    },
    sellerId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: "sellerId",
      comment: "The seller company selected in Step 1",
    },
    auctionNo: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      field: "auctionNo",
    },

    // --- Step 2: Vehicle Info ---
    category: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: "category",
    },
    brand: { type: DataTypes.STRING(100), allowNull: true, field: "brand" },
    model: { type: DataTypes.STRING(100), allowNull: true, field: "model" },
    year: { type: DataTypes.STRING(10), allowNull: true, field: "year" },
    registrationNo: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: "registrationNo",
    },
    registrationState: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: "registrationState",
    },
    rtoCode: { type: DataTypes.STRING(20), allowNull: true, field: "rtoCode" },
    chassisNo: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: "chassisNo",
    },
    engineNo: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: "engineNo",
    },

    // --- Step 3: Specifications ---
    fuelType: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: "fuelType",
    },
    transmission: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: "transmission",
    },
    ownership: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: "ownership",
    },
    kmDriven: {
      type: DataTypes.STRING(20),
      allowNull: true,
      field: "kmDriven",
    },
    vehicleColor: {
      type: DataTypes.STRING(20),
      allowNull: true,
      field: "vehicleColor",
    },
    engineCapacity: {
      type: DataTypes.STRING(20),
      allowNull: true,
      field: "engineCapacity",
    },
    vehicleCondition: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: "vehicleCondition",
    },
    insuranceStatus: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: "insuranceStatus",
    },
    insuranceExpiry: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      field: "insuranceExpiry",
    },
    batteryCondition: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: "batteryCondition",
    },
    tyreCondition: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: "tyreCondition",
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: "description",
    },

    // --- Step 4: Location & Inspection ---
    yardState: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: "yardState",
    },
    yardCity: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: "yardCity",
    },
    yardName: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: "yardName",
    },
    yardAddress: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: "yardAddress",
    },
    yardContactPerson: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: "yardContactPerson",
    },
    yardContactNumber: {
      type: DataTypes.STRING(20),
      allowNull: true,
      field: "yardContactNumber",
    },
    inspectionAvailable: {
      type: DataTypes.STRING(10),
      allowNull: true,
      field: "inspectionAvailable",
    },
    inspectionStartDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      field: "inspectionStartDate",
    },
    inspectionEndDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      field: "inspectionEndDate",
    },
    inspectionFrom: {
      type: DataTypes.STRING(10),
      allowNull: true,
      field: "inspectionFrom",
    },
    inspectionTo: {
      type: DataTypes.STRING(10),
      allowNull: true,
      field: "inspectionTo",
    },

    // --- Step 5 & 6: Images & Documents (JSON Arrays) ---
    images: {
      type: DataTypes.JSON,
      allowNull: true,
      field: "images",
      comment: "Stores { front, rear, left, right, interior: [] }",
    },
    documents: {
      type: DataTypes.JSON,
      allowNull: true,
      field: "documents",
      comment: "Stores { rcBook, insurance, noc, financeAuth: [] }",
    },

    // --- Step 7: Pricing ---
    startingBid: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: true,
      field: "startingBid",
    },
    reservePrice: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: true,
      field: "reservePrice",
    },
    bidIncrement: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: true,
      field: "bidIncrement",
    },
    securityDeposit: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: true,
      field: "securityDeposit",
    },
    buyerFee: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: true,
      field: "buyerFee",
    },
    gstRate: { type: DataTypes.STRING(10), allowNull: true, field: "gstRate" },
    paymentDeadline: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: "paymentDeadline",
    },

    // --- Step 8: Schedule ---
    auctionType: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: "auctionType",
    },
    auctionStart: {
      type: DataTypes.DATE,
      allowNull: true,
      field: "auctionStart",
    },
    auctionEnd: { type: DataTypes.DATE, allowNull: true, field: "auctionEnd" },
    autoExtension: {
      type: DataTypes.STRING(10),
      allowNull: true,
      field: "autoExtension",
    },
    extensionMinutes: {
      type: DataTypes.STRING(10),
      allowNull: true,
      field: "extensionMinutes",
    },
    maxExtensions: {
      type: DataTypes.STRING(10),
      allowNull: true,
      field: "maxExtensions",
    },
    terms: { type: DataTypes.TEXT, allowNull: true, field: "terms" },
    isSponsored: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: "isSponsored",
    },

    // --- Meta ---
    status: {
      type: DataTypes.ENUM("draft", "upcoming", "live"),
      allowNull: false,
      defaultValue: "draft",
      field: "status",
    },
    created: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    updated: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    delete: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: "delete",
    },
  };

  const options: ModelOptions = {
    tableName: "auction",
    timestamps: false,
    comment: "",
    indexes: [
      { unique: true, fields: ["auctionNo"] },
      { fields: ["companyId", "delete"] },
    ],
  };

  return sequelize.define("auction", attributes, options);
};
