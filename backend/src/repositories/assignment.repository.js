const { sql, getPool } = require("../config/db"); // match project.repository.js

async function createAssignment({ employeeId, projectId, startDate, endDate }) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input("employeeId", sql.Int, employeeId)
    .input("projectId", sql.Int, projectId)
    .input("startDate", sql.Date, startDate)
    .input("endDate", sql.Date, endDate).query(`
      INSERT INTO ProjectAssignments (EmployeeId, ProjectId, StartDate, EndDate)
      OUTPUT INSERTED.AssignmentId, INSERTED.EmployeeId, INSERTED.ProjectId,
             INSERTED.StartDate, INSERTED.EndDate
      VALUES (@employeeId, @projectId, @startDate, @endDate)
    `);
  return result.recordset[0];
}

async function findOverlap({ employeeId, projectId, startDate, endDate }) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input("employeeId", sql.Int, employeeId)
    .input("projectId", sql.Int, projectId)
    .input("startDate", sql.Date, startDate)
    .input("endDate", sql.Date, endDate).query(`
      SELECT TOP 1 AssignmentId
      FROM ProjectAssignments
      WHERE EmployeeId = @employeeId
        AND ProjectId = @projectId
        AND StartDate <= @endDate
        AND EndDate >= @startDate
    `);
  return result.recordset[0] || null;
}

async function getAllAssignments() {
  const pool = await getPool();
  const result = await pool.request().query(`
    SELECT a.AssignmentId, a.EmployeeId, u.FullName AS EmployeeName,
           a.ProjectId, p.ProjectCode, p.ProjectName,
           a.StartDate, a.EndDate
    FROM ProjectAssignments a
    JOIN Users u ON u.Id = a.EmployeeId
    JOIN Projects p ON p.ProjectId = a.ProjectId
    ORDER BY a.StartDate DESC
  `);
  return result.recordset;
}

async function getActiveAssignmentsForEmployee(employeeId) {
  const pool = await getPool();
  const result = await pool.request().input("employeeId", sql.Int, employeeId)
    .query(`
      SELECT a.AssignmentId, a.ProjectId, p.ProjectCode, p.ProjectName,
             p.ClientName, p.IsBillable, a.StartDate, a.EndDate
      FROM ProjectAssignments a
      JOIN Projects p ON p.ProjectId = a.ProjectId
      WHERE a.EmployeeId = @employeeId
        AND CAST(GETDATE() AS DATE) BETWEEN a.StartDate AND a.EndDate
      ORDER BY p.ProjectName
    `);
  return result.recordset;
}

async function getUserById(id) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input("id", sql.Int, id)
    .query(`SELECT Id, FullName, Role, IsActive FROM Users WHERE Id = @id`);
  return result.recordset[0] || null;
}

async function getProjectById(projectId) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input("projectId", sql.Int, projectId)
    .query(
      `SELECT ProjectId, ProjectCode, ProjectName, Status FROM Projects WHERE ProjectId = @projectId`,
    );
  return result.recordset[0] || null;
}

module.exports = {
  createAssignment,
  findOverlap,
  getAllAssignments,
  getActiveAssignmentsForEmployee,
  getUserById,
  getProjectById,
};
