const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const repo = require("../repositories/user.repository");

const ROLES = ["Employee", "Manager"];

function sign(user) {
  return jwt.sign(
    { sub: user.UserId, role: user.Role, name: user.FullName },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "1h" },
  );
}

async function register({ username, password, fullName, role }) {
  if (!username || !password || !fullName) {
    const e = new Error("username, password and fullName are required");
    e.status = 400;
    throw e;
  }
  if (password.length < 8) {
    const e = new Error("Password must be at least 8 characters");
    e.status = 400;
    throw e;
  }
  if (!ROLES.includes(role)) {
    const e = new Error("Role must be Employee or Manager");
    e.status = 400;
    throw e;
  }
  if (await repo.findByUsername(username)) {
    const e = new Error("Username already taken");
    e.status = 409;
    throw e;
  }
  const passwordHash = await bcrypt.hash(password, 10);
  return repo.create({ username, passwordHash, fullName, role });
}

async function login({ username, password }) {
  const user = username && (await repo.findByUsername(username));
  const ok = user && (await bcrypt.compare(password || "", user.PasswordHash));
  if (!ok) {
    const e = new Error("Invalid username or password");
    e.status = 401;
    throw e;
  }
  return {
    token: sign(user),
    user: {
      userId: user.UserId,
      username: user.Username,
      fullName: user.FullName,
      role: user.Role,
    },
  };
}

module.exports = { register, login };
