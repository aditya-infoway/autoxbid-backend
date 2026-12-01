import { Sequelize, DataTypes } from "sequelize";

export default (sequelize: Sequelize) => {
    return sequelize.define(
        "admin",
        {
            adminId: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            email: {
                type: DataTypes.STRING(50),
                allowNull: true,
            },
            password: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            name: {
                type: DataTypes.STRING(20),
                allowNull: true,
            },
           token: {
  type: DataTypes.TEXT,
  allowNull: true,
},
            delete: {
                type: DataTypes.INTEGER,
                allowNull: false,
                defaultValue: 0,
            },
            created: {
                type: DataTypes.DATE,
                defaultValue: DataTypes.NOW,
            },
            updated: {
                type: DataTypes.DATE,
                defaultValue: DataTypes.NOW,
            },
        },
        {
            tableName: "admin",
            freezeTableName: true,
            timestamps: false,
        }
    );
};