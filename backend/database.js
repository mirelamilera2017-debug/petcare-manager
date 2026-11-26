
require("dotenv").config({ path: require("path").resolve(__dirname, "../.env") });

const mysql = require("mysql2/promise");

// Conexão com o MySQL - PetCare Manager
const database = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT || 3306),
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

module.exports = database;
