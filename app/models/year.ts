import { Sequelize, DataTypes } from "sequelize";

export default (sequelize: Sequelize) => {
  const Year = sequelize.define(
    "year",
    {
      yearId: {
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
      year: {
        type: DataTypes.INTEGER,
        allowNull: false,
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
      tableName: "year",
      timestamps: false,
      freezeTableName: true,
    },
  );

  return Year;
};
