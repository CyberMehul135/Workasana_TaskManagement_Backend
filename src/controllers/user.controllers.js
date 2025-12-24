const User = require("../models/user.models");

const getAllOwnersController = async (req, res) => {
  try {
    const owners = await User.find({});
    res.status(200).json({ message: "Owners fetched successfully", owners });
  } catch (err) {
    res
      .status(err.statusCode || 500)
      .json({ success: false, message: err.message });
  }
};

module.exports = { getAllOwnersController };
