const express = require("express");
const router = express.Router();

const verifyJWT = require("../middlewares/verifyJWT.middlewares");
const {
  createProjectController,
  getAllProjectsController,
  getProjectByIdController,
  deleteProjectByIdController,
} = require("../controllers/project.controllers");

router.post("/", verifyJWT, createProjectController);
router.get("/", verifyJWT, getAllProjectsController);
router.get("/:id", verifyJWT, getProjectByIdController);
router.delete("/:id", verifyJWT, deleteProjectByIdController);

module.exports = router;
