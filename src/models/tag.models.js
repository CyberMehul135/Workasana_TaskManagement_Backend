const mongoose = require("mongoose");

const tagSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Please enter Tag name."],
    unique: true,
  },
});

module.exports = mongoose.model("Tag", tagSchema);
