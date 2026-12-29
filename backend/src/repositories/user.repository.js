const { sql, getPool } = require("../config/db");

async function findByUsername(username) {
  const pool = await getPool();
  const r = await pool
    .request()
    .input("username", sql.NVarChar(50), username)
    .query(
      "SELECT UserId, Username, PasswordHash, FullName, Role FROM Users WHERE Username = @username",
    );
  return r.recordset[0];
}

async function create({ username, passwordHash, fullName, role }) {
  const pool = await getPool();
  const r = await pool
    .request()
    .input("username", sql.NVarChar(50), username)
    .input("hash", sql.NVarChar(100), passwordHash)
    .input("fullName", sql.NVarChar(100), fullName)
    .input("role", sql.NVarChar(10), role)
    .query(`INSERT INTO Users (Username, PasswordHash, FullName, Role)
            OUTPUT INSERTED.UserId, INSERTED.Username, INSERTED.FullName, INSERTED.Role
            VALUES (@username, @hash, @fullName, @role)`);
  return r.recordset[0];
}

module.exports = { findByUsername, create };
