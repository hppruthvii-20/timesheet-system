// 3-TIER LAYERING (we fill it in over the next days):
//   route/controller -> service (business rules) -> repository (SQL only)
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const { getPool } = require("./config/db");

const app = express();

app.use(helmet()); // safe headers
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true })); // credentials = allow cookies
app.use(express.json()); // parse JSON bodies
app.use(cookieParser()); // read cookies
app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/projects", require("./routes/project.routes"));
const assignmentRoutes = require("./routes/assignment.routes");
app.use("/api/assignments", assignmentRoutes);
// Health check: proves the server AND the database are reachable.
app.get("/api/health", async (_req, res) => {
  try {
    await (await getPool()).request().query("SELECT 1 AS ok");
    res.json({ status: "ok" });
  } catch (err) {
    res.status(500).json({ status: "db error", message: err.message });
  }
});
app.use((err, _req, res, _next) => {
  res
    .status(err.status || 500)
    .json({ message: err.message || "Server error" });
});
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`API running on :${PORT}`));
module.exports = app;
