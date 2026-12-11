import { DataTypes, Sequelize, ModelAttributes, ModelOptions } from "sequelize";

export default (sequelize: Sequelize) => {
  const attributes: ModelAttributes = {
    wishlistId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true,
      autoIncrement: true,
      field: "wishlistId",
    },
    buyerId: { type: DataTypes.INTEGER, allowNull: false, field: "buyerId" },
    auctionId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "auctionId",
    },
    created: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  };

  const options: ModelOptions = {
    tableName: "wishlist",
    timestamps: false,
    indexes: [{ unique: true, fields: ["buyerId", "auctionId"] }],
  };

  return sequelize.define("wishlist", attributes, options);
};
