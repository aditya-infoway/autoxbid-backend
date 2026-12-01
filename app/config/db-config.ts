import dotenv from "dotenv";
import { Dialect } from "sequelize";

dotenv.config();

const dbConfig = {
    HOST: process.env.DB_HOST || "localhost",

    USER: process.env.DB_USER || "postgres",

    PASSWORD: process.env.DB_PASS || "",

    DB: process.env.DB_NAME || "auto_bid",

    PORT: Number(process.env.DB_PORT || 5432),

    dialect: "postgres" as Dialect,

    pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000,
    },

    logging: false,

    define: {
        timestamps: false,
    },
};

export default dbConfig;