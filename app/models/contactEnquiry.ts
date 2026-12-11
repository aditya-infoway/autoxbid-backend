import { DataTypes, Sequelize, ModelAttributes, ModelOptions } from "sequelize";

export default (sequelize: Sequelize) => {
  const attributes: ModelAttributes = {
    enquiryId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true,
      autoIncrement: true,
      field: "enquiryId",
    },
    name: { type: DataTypes.STRING(100), allowNull: false, field: "name" },
    email: { type: DataTypes.STRING(150), allowNull: false, field: "email" },
    topic: { type: DataTypes.STRING(100), allowNull: false, field: "topic" },
    message: { type: DataTypes.TEXT, allowNull: false, field: "message" },
    status: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: "new",
      field: "status",
    },
    delete: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: "delete",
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
  };

  const options: ModelOptions = {
    tableName: "contactEnquiry",
    timestamps: false,
  };
  return sequelize.define("contactEnquiry", attributes, options);
};
