const User = require("../models/user.models");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { validationUserData, validationLogin } = require("../utils/validation");

const JWT_SECRET = process.env.JWT_SECRET;

const signupController = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    // Validation of data
    validationUserData(req.body);

    // Check Duplicate entery
    const userExist = await User.findOne({ email: email });
    if (userExist) {
      const err = new Error("User already exist.");
      err.statusCode = 409;
      throw err;
    }

    // Encrypt the password
    const passwordHash = await bcrypt.hash(password, 10);

    // Save User
    const user = new User({
      name,
      email,
      password: passwordHash,
    });
    const saveUser = await user.save();
    res.status(201).json({ message: "User created successfully.", saveUser });
  } catch (err) {
    res.status(err.statusCode || 500).json({ err: err.message });
  }
};

const loginController = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate of data
    validationLogin(req.body);

    // Check Email & Password
    const user = await User.findOne({ email: email });
    if (!user) {
      const err = new Error("Invalid Credentials");
      err.statusCode = 401;
      throw err;
    }
    const isPasswordValid = await bcrypt.compare(password, user.password);

    // If Email-Password valid, Generate & Send Token
    if (isPasswordValid) {
      const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, {
        expiresIn: "24h",
      });
      res.status(200).json({ message: "Login Successfully", token });
    } else {
      const err = new Error("Invalid Credentials");
      err.statusCode = 401;
      throw err;
    }
  } catch (err) {
    console.log(err);
    res
      .status(err.statusCode || 500)
      .json({ success: false, message: err.message });
  }
};

const getUserDetail = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await User.findOne({ _id: userId }).select("name email");

    res.status(200).json({ message: "User data fetched successfully.", user });
  } catch (err) {
    res.status(err.statusCode || 500).json({ err: err.message });
  }
};

const updateUserDetails = async (req, res) => {
  try {
    const userId = req.params.id;
    const dataToUpdate = req.body;

    const user = await User.findByIdAndUpdate(userId, dataToUpdate, {
      new: true,
      runValidators: true,
    });

    if (!user) {
      res.status(404).json({ err: "User not found." });
    }

    res.status(200).json({ message: "Userdetail updated successfully.", user });
  } catch (err) {
    res.status(err.statusCode || 500).json({ err: err.message });
  }
};

module.exports = {
  signupController,
  loginController,
  getUserDetail,
  updateUserDetails,
};
