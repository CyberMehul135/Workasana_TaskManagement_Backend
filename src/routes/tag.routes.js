const express = require("express");
const router = express.Router();

const verifyJWT = require("../middlewares/verifyJWT.middlewares");
const {
  createTagController,
  getAllTagsController,
} = require("../controllers/tag.controllers");

router.post("/", verifyJWT, createTagController);
router.get("/", verifyJWT, getAllTagsController);

module.exports = router;
