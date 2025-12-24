const Project = require("../models/project.models");
const { validateProjectData } = require("../utils/validation");

const createProjectController = async (req, res) => {
  try {
    const { name, description } = req.body;

    // Validation of data
    validateProjectData(req.body);

    // Duplicate Entery
    const existingProject = await Project.findOne({ name: name });
    if (existingProject) {
      const err = new Error("Project name is already there.");
      err.statusCode = 409;
      throw err;
    }

    const project = new Project({ name, description });
    const saveProject = await project.save();
    res
      .status(201)
      .json({ message: "Project created successfully.", saveProject });
  } catch (err) {
    res.status(err.statusCode || 500).json({ err: err.message });
  }
};

const getAllProjectsController = async (req, res) => {
  try {
    const projects = await Project.aggregate([
      {
        $lookup: {
          from: "tasks",
          localField: "_id",
          foreignField: "project",
          as: "tasks",
        },
      },
      {
        $addFields: {
          totalTasks: { $size: "$tasks" },
          completedTasks: {
            $size: {
              $filter: {
                input: "$tasks",
                as: "task",
                cond: { $eq: ["$$task.status", "Completed"] },
              },
            },
          },
        },
      },
      {
        $project: {
          tasks: 0,
        },
      },
    ]);
    res
      .status(200)
      .json({ message: "Projects fetched successfully.", projects });
  } catch (err) {
    console.error(err);
    res.status(err.status || 500).json({ err: err.message });
  }
};

const getProjectByIdController = async (req, res) => {
  try {
    const projectId = req.params.id;

    const project = await Project.findById(projectId);

    // If Project not found.
    if (!project) {
      res.status(404).json({ message: "Project not found." });
    }

    res.status(200).json({ message: "Project fetched successfully", project });
  } catch (err) {
    res.status(err.statusCode || 500).json({ err: err.message });
  }
};

const deleteProjectByIdController = async (req, res) => {
  try {
    const projectId = req.params.id;

    const deletedProject = await Project.findByIdAndDelete(projectId);

    // If Project not found
    if (!deletedProject) {
      res.status(404).json({ message: "Project Not found" });
    }

    res
      .status(200)
      .json({ message: "Project deleted successfully.", deletedProject });
  } catch (err) {
    res.status(err.statusCode || 500).json({ err: err.message });
  }
};

module.exports = {
  createProjectController,
  getAllProjectsController,
  getProjectByIdController,
  deleteProjectByIdController,
};
