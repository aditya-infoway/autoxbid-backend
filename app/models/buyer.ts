import { Sequelize, DataTypes } from "sequelize";

export default (sequelize: Sequelize) => {
  return sequelize.define(
    "buyer",
    {
      buyerId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      mobile: {
        type: DataTypes.STRING(15),
        allowNull: false,
      },
      isMobileVerified: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      buyerType: {
        type: DataTypes.ENUM("dealer", "individual"),
        allowNull: false,
      },
      fullName: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      birthDate: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      email: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      pan: {
        type: DataTypes.STRING(10),
        allowNull: false,
      },
      profilePhoto: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      // Business Details (Optional based on buyerType)
      businessName: { type: DataTypes.STRING(100), allowNull: true },
      businessType: { type: DataTypes.STRING(100), allowNull: true },
      authorizedPerson: { type: DataTypes.STRING(100), allowNull: true },
      businessPan: { type: DataTypes.STRING(10), allowNull: true },
      gst: { type: DataTypes.STRING(15), allowNull: true },
      businessRegistration: { type: DataTypes.STRING(100), allowNull: true },
      // Address Details
      addressType: { type: DataTypes.STRING(20), allowNull: false },
      address: { type: DataTypes.TEXT, allowNull: false },
      country: { type: DataTypes.STRING(50), allowNull: false },
      state: { type: DataTypes.STRING(50), allowNull: false },
      district: { type: DataTypes.STRING(50), allowNull: false },
      city: { type: DataTypes.STRING(50), allowNull: false },
      pincode: { type: DataTypes.STRING(10), allowNull: false },
      // KYC Documents (JSON)
      kycDocuments: {
        type: DataTypes.JSON,
        allowNull: true,
      },
      // Bank Details
      accountHolder: { type: DataTypes.STRING(100), allowNull: false },
      bankName: { type: DataTypes.STRING(100), allowNull: false },
      accountNumber: { type: DataTypes.STRING(50), allowNull: false },
      ifsc: { type: DataTypes.STRING(11), allowNull: false },
      bankProof: { type: DataTypes.STRING(255), allowNull: false },
      // Meta
      status: {
        type: DataTypes.ENUM("pending", "active", "blocked"),
        defaultValue: "pending",
      },
      token: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      delete: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      created: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
      updated: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    },
    {
      tableName: "buyer",
      freezeTableName: true,
      timestamps: false,
      indexes: [
        {
          unique: true,
          fields: ["mobile"],
          name: "buyer_mobile_active_unique",
          where: { delete: 0 },
        },
        {
          unique: true,
          fields: ["email"],
          name: "buyer_email_active_unique",
          where: { delete: 0 },
        },
      ],
    },
  );
};
