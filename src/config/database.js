
const Sequelize = require("sequelize");
const path = require("path");
const fs = require("fs");
//import * as dotenv from "dotenv";

require("dotenv").config();

const caPath = path.join(__dirname, "..","..", "certs", "isrgrootx1.pem");
//const caPath = "D:/DKP/expense-tracker-backend/certs/ca.pem";

//console.log("read...------:",fs.readFileSync(caPath,"utf8"));

const sequelize = new Sequelize(
   process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {

  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  dialect: "mysql",
  logging: false,
  dialectOptions: process.env.DB_SSL === "true" ? {
   ssl:{ 
    ca: process.env.DB_SSL_CA,
    //ca: fs.readFileSync(caPath, "utf8"),
    rejectUnauthorized: false,
    minVersion: "TLSv1.2",
   }
  } : {},
});

module.exports = sequelize;