const express = require("express");
const router = express.Router();

const {
  createTaskController,
  getTasksByQueryController,
  getTaskByIdController,
  updateTaskController,
  deleteTaskController,
} = require("../controllers/task.controllers");
const verifyJWT = require("../middlewares/verifyJWT.middlewares");

router.post("/", verifyJWT, createTaskController);
router.get("/", verifyJWT, getTasksByQueryController);
router.get("/:id", verifyJWT, getTaskByIdController);
router.post("/:id", verifyJWT, updateTaskController);
router.delete("/:id", verifyJWT, deleteTaskController);

module.exports = router;
