const repo = require("../repositories/project.repository");

const fail = (status, message) => Object.assign(new Error(message), { status });

function clean(b = {}) {
  const projectCode = (b.projectCode || "").trim().toUpperCase();
  const projectName = (b.projectName || "").trim();
  const clientName = (b.clientName || "").trim();

  if (!projectCode || !projectName || !clientName) {
    throw fail(400, "projectCode, projectName and clientName are required");
  }
  if (projectCode.length > 20) {
    throw fail(400, "projectCode must be 20 characters or fewer");
  }
  if (projectName.length > 100 || clientName.length > 100) {
    throw fail(
      400,
      "projectName and clientName must be 100 characters or fewer",
    );
  }
  return {
    projectCode,
    projectName,
    clientName,
    billableFlag: b.billableFlag ? 1 : 0,
  };
}

const list = (q = {}) =>
  repo.search({ search: (q.search || "").trim(), status: q.status });

async function get(id) {
  if (!Number.isInteger(id)) throw fail(400, "Invalid project id");
  const p = await repo.findById(id);
  if (!p) throw fail(404, "Project not found");
  return p;
}

async function create(body) {
  const data = clean(body);
  if (await repo.findByCode(data.projectCode)) {
    throw fail(409, "Project code already exists");
  }
  return repo.create(data);
}

async function update(id, body) {
  await get(id);
  const data = clean(body);
  const same = await repo.findByCode(data.projectCode);
  if (same && same.ProjectId !== id) {
    throw fail(409, "Project code already exists");
  }
  return repo.update(id, data);
}

async function setStatus(id, status) {
  if (!["Active", "Inactive"].includes(status)) {
    throw fail(400, "Status must be Active or Inactive");
  }
  await get(id);
  return repo.setStatus(id, status);
}

module.exports = { list, get, create, update, setStatus };
