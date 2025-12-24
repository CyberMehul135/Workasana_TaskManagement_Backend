const express = require("express");
const router = express.Router();

const verifyJWT = require("../middlewares/verifyJWT.middlewares");
const {
  createTeamController,
  getAllTeamsController,
  getTeamByIdController,
  updateTeamController,
} = require("../controllers/team.controllers");

router.post("/", verifyJWT, createTeamController);
router.get("/", verifyJWT, getAllTeamsController);
router.get("/:id", verifyJWT, getTeamByIdController);
router.post("/:id", verifyJWT, updateTeamController);

module.exports = router;
