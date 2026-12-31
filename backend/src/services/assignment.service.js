const repo = require("../repositories/assignment.repository");

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function isValidDate(value) {
  return typeof value === "string" && !isNaN(Date.parse(value));
}

async function assignProject({ employeeId, projectId, startDate, endDate }) {
  // 1. Required fields
  if (!employeeId || !projectId || !startDate || !endDate) {
    throw httpError(
      400,
      "employeeId, projectId, startDate and endDate are required",
    );
  }

  // 2. Date checks
  if (!isValidDate(startDate) || !isValidDate(endDate)) {
    throw httpError(400, "Dates must be valid, for example 2026-01-15");
  }
  if (new Date(endDate) < new Date(startDate)) {
    throw httpError(400, "endDate cannot be before startDate");
  }

  // 3. Employee must exist, be active, and have the Employee role
  const user = await repo.getUserById(employeeId);
  if (!user) throw httpError(404, "Employee not found");
  if (!user.IsActive) throw httpError(400, "Employee is not active");
  if (user.Role !== "Employee") {
    throw httpError(
      400,
      "Projects can only be assigned to users with the Employee role",
    );
  }

  // 4. Project must exist
  const project = await repo.getProjectById(projectId);
  if (!project) throw httpError(404, "Project not found");

  // 5. No overlapping assignment
  const overlap = await repo.findOverlap({
    employeeId,
    projectId,
    startDate,
    endDate,
  });
  if (overlap) {
    throw httpError(
      409,
      "Employee already has an assignment on this project for these dates",
    );
  }

  return repo.createAssignment({ employeeId, projectId, startDate, endDate });
}

async function listAssignments() {
  return repo.getAllAssignments();
}

async function getMyAssignments(employeeId) {
  return repo.getActiveAssignmentsForEmployee(employeeId);
}

module.exports = { assignProject, listAssignments, getMyAssignments };
