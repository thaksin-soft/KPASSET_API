const { Pool } = require("pg");

const connected = new Pool({
  host: "localhost",
  user: "postgres",
  database: "KPASSET",
  password: "6487",
  port : "5432"
});

// 2. ເພີ່ມ Secret Key ໄວ້ບ່ອນນີ້ເລີຍ (ປ່ຽນເປັນຄ່າທີ່ Daniel ຕ້ອງການ)
const secretKey = "KP$in#@!26";

module.exports = { 
  connected, 
  secretKey };
 