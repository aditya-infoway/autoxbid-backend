import { DataTypes, Sequelize, ModelAttributes, ModelOptions } from "sequelize";

export default (sequelize: Sequelize) => {
  const attributes: ModelAttributes = {
    sellerId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true,
      autoIncrement: true,
      field: "sellerId",
    },
    companyId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "companyId",
    },

    // Auto generated
    sellerCode: {
      type: DataTypes.STRING(50),
      allowNull: false,
      field: "sellerCode",
    },

    // Company Information
    companyName: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: "companyName",
    },
    companyType: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: "companyType",
    },
    cinNumber: {
      type: DataTypes.STRING(21),
      allowNull: true,
      field: "cinNumber",
    },
    panNumber: {
      type: DataTypes.STRING(10),
      allowNull: false,
      field: "panNumber",
    },
    gstNumber: {
      type: DataTypes.STRING(15),
      allowNull: true,
      field: "gstNumber",
    },
    companyEmail: {
      type: DataTypes.STRING(150),
      allowNull: false,
      field: "companyEmail",
    },
    companyMobile: {
      type: DataTypes.STRING(15),
      allowNull: false,
      field: "companyMobile",
    },
    website: { type: DataTypes.STRING(255), allowNull: true, field: "website" },

    // Contact Person
    contactName: {
      type: DataTypes.STRING(150),
      allowNull: false,
      field: "contactName",
    },
    designation: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: "designation",
    },
    contactMobile: {
      type: DataTypes.STRING(15),
      allowNull: false,
      field: "contactMobile",
    },
    contactEmail: {
      type: DataTypes.STRING(150),
      allowNull: false,
      field: "contactEmail",
    },
    alternateMobile: {
      type: DataTypes.STRING(15),
      allowNull: true,
      field: "alternateMobile",
    },

    // Address
    address: { type: DataTypes.TEXT, allowNull: false, field: "address" },
    country: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: "country",
    },
    state: { type: DataTypes.STRING(100), allowNull: false, field: "state" },
    city: { type: DataTypes.STRING(100), allowNull: false, field: "city" },
    pinCode: { type: DataTypes.STRING(20), allowNull: false, field: "pinCode" },

    // Documents
    panCard: { type: DataTypes.STRING(255), allowNull: true, field: "panCard" },
    gstCertificate: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: "gstCertificate",
    },
    incorporation: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: "incorporation",
    },
    rbiCertificate: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: "rbiCertificate",
    },
    authorizationLetter: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: "authorizationLetter",
    },
    companyLogo: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: "companyLogo",
    },
    otherDocument: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: "otherDocument",
    },

    // Login
    loginEmail: {
      type: DataTypes.STRING(150),
      allowNull: false,
      field: "loginEmail",
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: "password",
    },

    status: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: "active",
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
    tableName: "seller",
    freezeTableName: true,
    timestamps: false,
    comment: "",
    indexes: [],
  };

  return sequelize.define("seller", attributes, options);
};
