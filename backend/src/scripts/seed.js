require("dotenv").config();
const bcrypt = require("bcryptjs");
const { sql, getPool } = require("../config/db");

const users = [
  { username: "manager", fullName: "Test Manager", role: "Manager" },
  { username: "emp1", fullName: "Employee One", role: "Employee" },
  { username: "emp2", fullName: "Employee Two", role: "Employee" },
];

(async () => {
  const pool = await getPool();
  const hash = await bcrypt.hash("Password@123", 10);
  for (const u of users) {
    await pool
      .request()
      .input("username", sql.NVarChar(50), u.username)
      .input("hash", sql.NVarChar(100), hash)
      .input("fullName", sql.NVarChar(100), u.fullName)
      .input("role", sql.NVarChar(10), u.role)
      .query(`IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = @username)
              INSERT INTO Users (Username, PasswordHash, FullName, Role)
              VALUES (@username, @hash, @fullName, @role)`);
    console.log("seeded:", u.username);
  }
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
