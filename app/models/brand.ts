import { DataTypes } from "sequelize";

const BrandModel = (sequelize: any) => {
  const attributes = {
    brandId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true,
      autoIncrement: true,
      field: "brandId",
    },
    categoryId: { type: DataTypes.INTEGER, allowNull: true },
    companyId: { type: DataTypes.INTEGER, allowNull: true },

    brandName: {
      type: DataTypes.STRING(150),
      allowNull: false,
      field: "brandName",
    },

    logo: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: "logo",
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
      field: "created",
    },

    updated: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: "updated",
    },

    delete: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: "delete",
    },
  };

  const options = {
    tableName: "brand",
    timestamps: false,
    indexes: [
      {
        unique: true,
        fields: ["brandName"],
      },
    ],
  };

  return sequelize.define("brand", attributes, options);
};

export default BrandModel;
