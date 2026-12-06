const mysql = require('mysql2/promise');
const { db } = require('./index');

const pool = mysql.createPool({
  ...db,
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
  dateStrings: true,
  decimalNumbers: true,
  multipleStatements: false, // defence in depth against SQL injection
});

module.exports = pool;
