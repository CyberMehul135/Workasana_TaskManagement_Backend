const Task = require("../models/task.models");
const { validateTaskData } = require("../utils/validation");
const mongoose = require("mongoose");

const createTaskController = async (req, res) => {
  try {
    const {
      name,
      project,
      team,
      owners,
      tags,
      timeToComplete,
      status,
      createdAt,
      updatedAt,
    } = req.body;

    // validation of data
    validateTaskData(req.body);

    // Check Duplicate entery
    const taskExist = await Task.findOne({ name: name });
    if (taskExist) {
      const err = new Error(`Task name ${name} is already exist.`);
      err.statusCode = 409;
      throw err;
    }

    // Save data
    const task = new Task({
      name,
      project,
      team,
      owners,
      tags,
      timeToComplete,
      status,
      createdAt,
      updatedAt,
    });
    const saveTask = await task.save();
    res.status(201).json({ message: "Task created successfully.", saveTask });
  } catch (err) {
    console.error(err);
    res.status(err.statusCode || 500).json({ err: err.message });
  }
};

const getTasksByQueryController = async (req, res) => {
  try {
    const { _id, team, owners, tags, project, status, sort } = req.query;

    // FILTER
    const filter = {};
    if (_id) filter._id = new mongoose.Types.ObjectId(_id);
    if (team) filter.team = new mongoose.Types.ObjectId(team);
    if (project) filter.project = new mongoose.Types.ObjectId(project);
    if (owners) filter.owners = new mongoose.Types.ObjectId(owners);
    if (tags) filter.tags = new mongoose.Types.ObjectId(tags);
    if (status) filter.status = status;

    // PIPELINE BASE
    const pipeline = [{ $match: filter }];

    // SORT
    if (sort === "asc" || sort === "desc") {
      pipeline.push({
        $sort: {
          createdAt: sort === "asc" ? 1 : -1,
        },
      });
    }

    if (sort === "tags") {
      pipeline.push(
        {
          $lookup: {
            from: "tags",
            localField: "tags",
            foreignField: "_id",
            as: "tagDetails",
          },
        },
        {
          $addFields: {
            tagPriority: {
              $max: {
                $map: {
                  input: "$tagDetails",
                  as: "tag",
                  in: {
                    $switch: {
                      branches: [
                        { case: { $eq: ["$$tag.name", "High"] }, then: 3 },
                        { case: { $eq: ["$$tag.name", "Medium"] }, then: 2 },
                        { case: { $eq: ["$$tag.name", "Low"] }, then: 1 },
                      ],
                      default: 0,
                    },
                  },
                },
              },
            },
          },
        },
        {
          $sort: { tagPriority: -1 },
        },
        {
          $project: { tagPriority: 0 },
        }
      );
    }

    // EXECUTE
    const tasks = await Task.aggregate(pipeline);

    await Task.populate(tasks, [
      { path: "owners" },
      { path: "project" },
      { path: "team" },
    ]);

    res.status(200).json({
      message: "Tasks fetched successfully.",
      tasks,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ err: err.message });
  }
};

const getTaskByIdController = async (req, res) => {
  try {
    const id = req.params.id;

    const task = await Task.findById(id).populate("owners project team tags");

    res.status(200).json({ message: "Task fetched successfully.", task });
  } catch (err) {
    res.status(err.statusCode || 500).json({ err: err.message });
  }
};

const updateTaskController = async (req, res) => {
  try {
    const taskId = req.params.id;
    const dataToUpdate = req.body;

    // Find & Update
    const updatedTask = await Task.findByIdAndUpdate(taskId, dataToUpdate, {
      new: true,
      runValidators: true,
    });

    // If Task not-found
    if (!updatedTask) {
      const err = new Error(`Task with ID ${taskId} not found.`);
      err.statusCode = 404;
      throw err;
    }

    // If Task found
    res
      .status(200)
      .json({ message: "Task updated successfully.", updatedTask });
  } catch (err) {
    res.status(err.statusCode || 500).json({ err: err.message });
  }
};

const deleteTaskController = async (req, res) => {
  try {
    const taskId = req.params.id;

    // Find & Delete
    const deletedTask = await Task.findByIdAndDelete(taskId);

    // If Task not-found
    if (!deletedTask) {
      const err = new Error(`Task with ID ${taskId} not found.`);
      err.statusCode = 409;
      throw err;
    }

    // If Task found
    res.status(200).json({ message: "Task deleted successfully", deletedTask });
  } catch (err) {
    res.status(err.statusCode || 500).json({ err: err.message });
  }
};

module.exports = {
  createTaskController,
  getTasksByQueryController,
  getTaskByIdController,
  updateTaskController,
  deleteTaskController,
};
