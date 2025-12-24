const Tag = require("../models/tag.models");
const { validateTagData } = require("../utils/validation");

const createTagController = async (req, res) => {
  try {
    const { name } = req.body;

    // Validation of data
    validateTagData(req.body);

    // Check duplicate entery
    const tagExist = await Tag.findOne({ name: name });
    if (tagExist) {
      const err = new Error("Tag name already exist.");
      err.statusCode = 409;
      throw err;
    }

    // Save Data
    const newTag = new Tag({ name: name });
    const saveTag = await newTag.save();
    res.status(201).json({ message: "Tag created successfully.", saveTag });
  } catch (err) {
    res.status(err.statusCode || 500).json({ err: err.message });
  }
};

const getAllTagsController = async (req, res) => {
  try {
    const tags = await Tag.find({});
    res.status(200).json({ message: "Tags fetch successfully.", tags });
  } catch (err) {
    res.status(err.statusCode || 500).json({ err: err.message });
  }
};

module.exports = { createTagController, getAllTagsController };
