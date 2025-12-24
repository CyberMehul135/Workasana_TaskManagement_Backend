const express = require("express");
const app = express();
const cors = require("cors");
const { initializeDatabase } = require("./db/db.connect");

// Middlewares
app.use(express.json());
app.use(cors());

// Import router files
const authRouter = require("./routes/auth.routes");
const teamRouter = require("./routes/team.routes");
const tagRouter = require("./routes/tag.routes");
const projectRouter = require("./routes/project.routes");
const taksRouter = require("./routes/task.routes");
const ownerRouter = require("./routes/owner.routes");
const reportRouter = require("./routes/report.routes");

// Use router files
app.use("/auth", authRouter);
app.use("/teams", teamRouter);
app.use("/tags", tagRouter);
app.use("/projects", projectRouter);
app.use("/tasks", taksRouter);
app.use("/owners", ownerRouter);
app.use("/report", reportRouter);

const PORT = process.env.PORT || 3000;
(async () => {
  await initializeDatabase();
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
})();
