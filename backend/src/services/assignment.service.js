const repo = require("../repositories/assignment.repository");

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

async function assignProject(body) {
  const { employeeId, projectId, startDate, endDate } = body || {};

  if (!employeeId || !projectId || !startDate || !endDate) {
    throw httpError(
      400,
      "employeeId, projectId, startDate and endDate are required",
    );
  }

  const start = new Date(startDate);
  const end = new Date(endDate);
  if (isNaN(start) || isNaN(end)) {
    throw httpError(400, "Dates must be valid (YYYY-MM-DD)");
  }
  if (end < start) {
    throw httpError(400, "endDate must be on or after startDate");
  }

  const user = await repo.getUserById(Number(employeeId));
  if (!user) throw httpError(404, "Employee not found");
  if (user.Role !== "Employee") {
    throw httpError(400, "Only users with the Employee role can be assigned");
  }

  const project = await repo.getProjectById(Number(projectId));
  if (!project) throw httpError(404, "Project not found");

  const overlap = await repo.findOverlap(
    Number(employeeId),
    Number(projectId),
    startDate,
    endDate,
  );
  if (overlap) {
    throw httpError(
      409,
      "This employee already has an overlapping assignment on this project",
    );
  }

  return repo.insertAssignment(
    Number(employeeId),
    Number(projectId),
    startDate,
    endDate,
  );
}

function listAssignments() {
  return repo.listAll();
}

function getMyAssignments(userId) {
  return repo.listActiveForEmployee(userId);
}

module.exports = { assignProject, listAssignments, getMyAssignments };
