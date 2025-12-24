const express = require("express");
const router = express.Router();

const {
  getLastWeekCompletedTasks,
  getProjectWisePendingDays,
  getTaskClosedByTeams,
  getTasksClosedByOwner,
  getTasksClosedByProject,
  getTasksByStatus,
  getTasksByPriority,
  getLastWeekCreatedAndCompletedTasks,
} = require("../controllers/report.controllers");
const verifyJWT = require("../middlewares/verifyJWT.middlewares");

router.get("/last-week", verifyJWT, getLastWeekCompletedTasks);
router.get("/pending", verifyJWT, getProjectWisePendingDays);
router.get("/closed-tasks/teams", verifyJWT, getTaskClosedByTeams);
router.get("/closed-tasks/owners", verifyJWT, getTasksClosedByOwner);
router.get("/closed-tasks/project", verifyJWT, getTasksClosedByProject);
router.get("/tasks/stats/status", verifyJWT, getTasksByStatus);
router.get("/tasks/stats/priority", verifyJWT, getTasksByPriority);
router.get(
  "/tasks/stats/weekly-created-completed",
  getLastWeekCreatedAndCompletedTasks
);

module.exports = router;
