import { DataTypes } from "sequelize";

const CategoryModel = (sequelize: any) => {
  const attributes = {
    categoryId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true,
      autoIncrement: true,
      field: "categoryId",
    },

    categoryName: {
      type: DataTypes.STRING(150),
      allowNull: false,
      field: "categoryName",
    },

    companyId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "companyId",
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
    tableName: "category",
    timestamps: false,
    indexes: [
      {
        unique: true,
        fields: ["categoryName", "companyId"],
      },
    ],
  };

  return sequelize.define("category", attributes, options);
};

export default CategoryModel;
