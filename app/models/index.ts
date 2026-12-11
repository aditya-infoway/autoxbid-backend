import { Sequelize, DataTypes } from "sequelize";
import dbConfig from "../config/db-config";

// Database connection
const sequelize = new Sequelize({
  database: dbConfig.DB,
  username: dbConfig.USER,
  password: dbConfig.PASSWORD,
  host: dbConfig.HOST,
  port: dbConfig.PORT,
  dialect: dbConfig.dialect,
  pool: dbConfig.pool,
  logging: dbConfig.logging,
  define: dbConfig.define,
});

// Models
const db: any = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;
db.DataTypes = DataTypes;

// Admin Model
db.company = require("./company").default(sequelize);
db.admin = require("./admin").default(sequelize);
db.brand = require("./brand").default(sequelize);
db.model = require("./model").default(sequelize);
db.year = require("./year").default(sequelize);
db.variant = require("./variant").default(sequelize);
db.companydetails = require("./companydetails").default(sequelize);
db.financialyear = require("./financialyear").default(sequelize);
db.category = require("./category").default(sequelize);
db.seller = require("./seller").default(sequelize);
db.auction = require("./auction").default(sequelize);
db.buyer = require("./buyer").default(sequelize);
db.wishlist = require("./wishlist").default(sequelize);
db.contactEnquiry = require("./contactEnquiry").default(sequelize);
// Export
export default db;
