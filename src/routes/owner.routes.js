const express = require("express");
const router = express.Router();

const { getAllOwnersController } = require("../controllers/user.controllers");
const verifyJWT = require("../middlewares/verifyJWT.middlewares");

router.get("/", verifyJWT, getAllOwnersController);

module.exports = router;
