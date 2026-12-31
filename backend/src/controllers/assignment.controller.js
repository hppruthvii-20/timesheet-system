const service = require("../services/assignment.service");

async function create(req, res, next) {
  try {
    const assignment = await service.assignProject(req.body);
    res.status(201).json({ message: "Assignment created", data: assignment });
  } catch (err) {
    next(err);
  }
}

async function list(_req, res, next) {
  try {
    res.json({ data: await service.listAssignments() });
  } catch (err) {
    next(err);
  }
}

async function mine(req, res, next) {
  try {
    // Works whichever field your verifyToken sets
    const userId =
      req.user.userId ?? req.user.UserId ?? req.user.id ?? req.user.sub;
    res.json({ data: await service.getMyAssignments(Number(userId)) });
  } catch (err) {
    next(err);
  }
}

module.exports = { create, list, mine };
