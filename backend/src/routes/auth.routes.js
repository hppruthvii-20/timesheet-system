const router = require("express").Router();
const auth = require("../services/auth.service");
const { verifyToken, authorizeRole } = require("../middleware/auth");

router.post("/register", async (req, res, next) => {
  try {
    res.status(201).json(await auth.register(req.body));
  } catch (e) {
    next(e);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    res.json(await auth.login(req.body));
  } catch (e) {
    next(e);
  }
});

router.get("/me", verifyToken, (req, res) => res.json(req.user));

// Manager-only test route
router.get(
  "/manager-only",
  verifyToken,
  authorizeRole(["Manager"]),
  (req, res) => res.json({ message: `Welcome, manager ${req.user.name}` }),
);

module.exports = router;
