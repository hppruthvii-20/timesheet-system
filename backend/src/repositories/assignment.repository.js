const sql = require("mssql");
const { getPool } = require("../config/db");

async function getUserById(id) {
  const pool = await getPool();
  const r = await pool
    .request()
    .input("id", sql.Int, id)
    .query("SELECT UserId, FullName, Role FROM Users WHERE UserId = @id");
  return r.recordset[0];
}

async function getProjectById(id) {
  const pool = await getPool();
  const r = await pool
    .request()
    .input("id", sql.Int, id)
    .query(
      "SELECT ProjectId, ProjectCode, ProjectName, Status FROM Projects WHERE ProjectId = @id",
    );
  return r.recordset[0];
}

// Same employee + same project with overlapping dates
async function findOverlap(employeeId, projectId, startDate, endDate) {
  const pool = await getPool();
  const r = await pool
    .request()
    .input("employeeId", sql.Int, employeeId)
    .input("projectId", sql.Int, projectId)
    .input("startDate", sql.Date, startDate)
    .input("endDate", sql.Date, endDate).query(`
      SELECT AssignmentId FROM ProjectAssignments
      WHERE EmployeeId = @employeeId
        AND ProjectId = @projectId
        AND StartDate <= @endDate
        AND EndDate >= @startDate`);
  return r.recordset[0];
}

async function insertAssignment(employeeId, projectId, startDate, endDate) {
  const pool = await getPool();
  const r = await pool
    .request()
    .input("employeeId", sql.Int, employeeId)
    .input("projectId", sql.Int, projectId)
    .input("startDate", sql.Date, startDate)
    .input("endDate", sql.Date, endDate).query(`
      INSERT INTO ProjectAssignments (EmployeeId, ProjectId, StartDate, EndDate)
      OUTPUT INSERTED.AssignmentId, INSERTED.EmployeeId, INSERTED.ProjectId,
             INSERTED.StartDate, INSERTED.EndDate
      VALUES (@employeeId, @projectId, @startDate, @endDate)`);
  return r.recordset[0];
}

async function listAll() {
  const pool = await getPool();
  const r = await pool.request().query(`
    SELECT a.AssignmentId, a.EmployeeId, u.FullName AS EmployeeName,
           a.ProjectId, p.ProjectCode, p.ProjectName,
           a.StartDate, a.EndDate
    FROM ProjectAssignments a
    JOIN Users u ON u.UserId = a.EmployeeId
    JOIN Projects p ON p.ProjectId = a.ProjectId
    ORDER BY a.StartDate DESC`);
  return r.recordset;
}

// Only assignments active today
async function listActiveForEmployee(employeeId) {
  const pool = await getPool();
  const r = await pool.request().input("employeeId", sql.Int, employeeId)
    .query(`
      SELECT a.AssignmentId, a.ProjectId, p.ProjectCode, p.ProjectName,
             p.ClientName, p.IsBillable, a.StartDate, a.EndDate
      FROM ProjectAssignments a
      JOIN Projects p ON p.ProjectId = a.ProjectId
      WHERE a.EmployeeId = @employeeId
        AND CAST(GETDATE() AS date) BETWEEN a.StartDate AND a.EndDate
      ORDER BY p.ProjectName`);
  return r.recordset;
}

module.exports = {
  getUserById,
  getProjectById,
  findOverlap,
  insertAssignment,
  listAll,
  listActiveForEmployee,
};
