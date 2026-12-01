import { Sequelize, DataTypes } from "sequelize";

export default (sequelize: Sequelize) => {
  const Variant = sequelize.define(
    "variant",
    {
      variantId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
       categoryId: { type: DataTypes.INTEGER, allowNull: true },
    companyId: { type: DataTypes.INTEGER, allowNull: true },
      brandId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      modelId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      yearId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      variantName: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      logo: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      status: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: "active",
      },
      created: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      updated: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      delete: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
    },
    {
      tableName: "variant",
      timestamps: false,
      freezeTableName: true,
    },
  );

  return Variant;
};