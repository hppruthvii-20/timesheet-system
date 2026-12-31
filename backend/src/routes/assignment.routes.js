const express = require("express");
const controller = require("../controllers/assignment.controller");
const { verifyToken, authorizeRole } = require("../middleware/auth");

const router = express.Router();

// Employee sees their own active assignments
router.get("/my", verifyToken, controller.mine);

// Everything below is Manager only
router.post("/", verifyToken, authorizeRole(["Manager"]), controller.create);
router.get("/", verifyToken, authorizeRole(["Manager"]), controller.list);

module.exports = router;
