const router = require("express").Router();
const svc = require("../services/project.service");
const { verifyToken, authorizeRole } = require("../middleware/auth");

// Every route below needs a valid token AND the Manager role
router.use(verifyToken, authorizeRole(["Manager"]));

const wrap = (fn) => (req, res, next) => fn(req, res).catch(next);

router.get(
  "/",
  wrap(async (req, res) => res.json(await svc.list(req.query))),
);

router.get(
  "/:id",
  wrap(async (req, res) => res.json(await svc.get(+req.params.id))),
);

router.post(
  "/",
  wrap(async (req, res) => res.status(201).json(await svc.create(req.body))),
);

router.put(
  "/:id",
  wrap(async (req, res) =>
    res.json(await svc.update(+req.params.id, req.body)),
  ),
);

router.patch(
  "/:id/status",
  wrap(async (req, res) =>
    res.json(await svc.setStatus(+req.params.id, req.body.status)),
  ),
);

module.exports = router;
