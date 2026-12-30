const jwt = require("jsonwebtoken");

function verifyToken(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ")
    ? header.slice(7)
    : req.cookies?.token;
  if (!token) return res.status(401).json({ message: "Not logged in" });
  try {
    const p = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { userId: p.sub, role: p.role, name: p.name };
    next();
  } catch {
    res.status(401).json({ message: "Token invalid or expired" });
  }
}

function authorizeRole(roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res
        .status(403)
        .json({ message: "You do not have access to this" });
    }
    next();
  };
}

module.exports = { verifyToken, authorizeRole };
