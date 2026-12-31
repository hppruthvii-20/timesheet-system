const express = require("express");
const controller = require("../controllers/assignment.controller");
const { authenticate, authorize } = require("../middleware/auth"); // match project.routes.js

const router = express.Router();

// Manager creates an assignment
router.post("/", authenticate, authorize("Manager"), controller.create);

// Manager sees all assignments
router.get("/", authenticate, authorize("Manager"), controller.list);

// Employee sees their own active assignments
router.get("/my", authenticate, controller.mine);

module.exports = router;
