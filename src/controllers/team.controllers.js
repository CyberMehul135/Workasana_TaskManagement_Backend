const Team = require("../models/team.models");
const { validateTeamData } = require("../utils/validation");

const createTeamController = async (req, res) => {
  try {
    const { name, description, members } = req.body;
    // Validation of data
    validateTeamData(req.body);

    // Check Duplicate Entery
    const existingTeam = await Team.findOne({ name: name });
    if (existingTeam) {
      const err = new Error(`Team name '${name}' is already there`);
      err.statusCode = 409;
      throw err;
    }

    const team = new Team({ name, description, members });
    const saveTeam = await team.save();
    res.status(201).json({ message: "Team created successfully", saveTeam });
  } catch (err) {
    res.status(err.statusCode || 500).json({ err: err.message });
  }
};

const getAllTeamsController = async (req, res) => {
  try {
    const teams = await Team.aggregate([
      {
        $lookup: {
          from: "tasks",
          localField: "_id",
          foreignField: "team",
          as: "task",
        },
      },
      {
        $addFields: {
          activeTasks: {
            $filter: {
              input: "$task",
              as: "t",
              cond: { $ne: ["$$t.status", "Completed"] },
            },
          },
        },
      },
      {
        $project: {
          _id: "$_id",
          teamName: "$name",
          teamMembers: "$members",
          activeTasks: "$activeTasks.name",
        },
      },
    ]);

    res.status(200).json({ message: "Teams fetched successfully.", teams });
  } catch (err) {
    res.status(err.statusCode || 500).json({ err: err.message });
  }
};

const getTeamByIdController = async (req, res) => {
  try {
    const id = req.params.id;

    const team = await Team.findById(id).populate("members");
    res.status(200).json({ message: "Team fetched successfully.", team });
  } catch (err) {
    res.status(err.statusCode || 500).json({ err: err.message });
  }
};

const updateTeamController = async (req, res) => {
  try {
    const id = req.params.id;
    const data = req.body;

    const team = await Team.findByIdAndUpdate(id, data);
    res.status(200).json({ message: "Team updated successfully.", team });
  } catch (err) {
    res.status(err.statusCode || 500).json({ err: err.message });
  }
};

module.exports = {
  createTeamController,
  getAllTeamsController,
  getTeamByIdController,
  updateTeamController,
};
