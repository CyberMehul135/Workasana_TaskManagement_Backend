const express = require("express");
const router = express.Router();

const {
  signupController,
  loginController,
  getUserDetail,
  updateUserDetails,
} = require("../controllers/auth.controllers");
const verifyJWT = require("../middlewares/verifyJWT.middlewares");

router.post("/signup", signupController);
router.post("/login", loginController);
router.get("/me", verifyJWT, getUserDetail);
router.post("/me/:id", verifyJWT, updateUserDetails);

module.exports = router;
