const { sql, getPool } = require("../config/db");

async function search({ search, status }) {
  const r = (await getPool()).request();
  let where = "WHERE 1=1";
  if (search) {
    r.input("search", sql.NVarChar(100), `%${search}%`);
    where +=
      " AND (ProjectCode LIKE @search OR ProjectName LIKE @search OR ClientName LIKE @search)";
  }
  if (status) {
    r.input("status", sql.NVarChar(10), status);
    where += " AND Status = @status";
  }
  const result = await r.query(
    `SELECT * FROM Projects ${where} ORDER BY ProjectCode`,
  );
  return result.recordset;
}

async function findById(id) {
  const r = (await getPool()).request().input("id", sql.Int, id);
  return (await r.query("SELECT * FROM Projects WHERE ProjectId = @id"))
    .recordset[0];
}

async function findByCode(code) {
  const r = (await getPool()).request().input("code", sql.NVarChar(20), code);
  return (await r.query("SELECT * FROM Projects WHERE ProjectCode = @code"))
    .recordset[0];
}

async function create({ projectCode, projectName, clientName, billableFlag }) {
  const r = (await getPool())
    .request()
    .input("code", sql.NVarChar(20), projectCode)
    .input("name", sql.NVarChar(100), projectName)
    .input("client", sql.NVarChar(100), clientName)
    .input("billable", sql.Bit, billableFlag);
  return (
    await r.query(`
    INSERT INTO Projects (ProjectCode, ProjectName, ClientName, IsBillable, Status)
    OUTPUT INSERTED.*
    VALUES (@code, @name, @client, @billable, 'Active')`)
  ).recordset[0];
}

async function update(
  id,
  { projectCode, projectName, clientName, billableFlag },
) {
  const r = (await getPool())
    .request()
    .input("id", sql.Int, id)
    .input("code", sql.NVarChar(20), projectCode)
    .input("name", sql.NVarChar(100), projectName)
    .input("client", sql.NVarChar(100), clientName)
    .input("billable", sql.Bit, billableFlag);
  return (
    await r.query(`
    UPDATE Projects
    SET ProjectCode = @code, ProjectName = @name, ClientName = @client, IsBillable = @billable
    OUTPUT INSERTED.*
    WHERE ProjectId = @id`)
  ).recordset[0];
}

async function setStatus(id, status) {
  const r = (await getPool())
    .request()
    .input("id", sql.Int, id)
    .input("status", sql.NVarChar(10), status);
  return (
    await r.query(`
    UPDATE Projects SET Status = @status OUTPUT INSERTED.* WHERE ProjectId = @id`)
  ).recordset[0];
}

module.exports = { search, findById, findByCode, create, update, setStatus };
