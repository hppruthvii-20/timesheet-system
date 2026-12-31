const service = require("../services/assignment.service");

async function create(req, res, next) {
  try {
    const assignment = await service.assignProject(req.body);
    res.status(201).json({ message: "Assignment created", data: assignment });
  } catch (err) {
    next(err);
  }
}

async function list(req, res, next) {
  try {
    const data = await service.listAssignments();
    res.json({ data });
  } catch (err) {
    next(err);
  }
}

async function mine(req, res, next) {
  try {
    const data = await service.getMyAssignments(req.user.id);
    res.json({ data });
  } catch (err) {
    next(err);
  }
}

module.exports = { create, list, mine };
