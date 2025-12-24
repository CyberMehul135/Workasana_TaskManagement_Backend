const Task = require("../models/task.models");

const getLastWeekCompletedTasks = async (req, res) => {
  try {
    const today = new Date();
    const lastWeek = new Date();
    lastWeek.setDate(today.getDate() - 7);

    const tasks = await Task.aggregate([
      {
        $match: {
          status: { $eq: "Completed" },
          updatedAt: { $gt: lastWeek, $lte: today },
        },
      },
      {
        $addFields: {
          dayNumber: { $dayOfWeek: "$updatedAt" },
        },
      },
      {
        $group: {
          _id: "$dayNumber",
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          day: {
            $arrayElemAt: [
              ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
              { $subtract: ["$_id", 1] },
            ],
          },
          count: 1,
        },
      },
      {
        $sort: {
          day: 1,
        },
      },
    ]);

    res.status(200).json({
      message: "LastWeek Completed tasks fetched successfully",
      tasks,
    });
  } catch (err) {
    res.status(err.statusCode || 500).json({ err: err.message });
  }
};

const getProjectWisePendingDays = async (req, res) => {
  try {
    const today = new Date();

    const data = await Task.aggregate([
      {
        $match: {
          status: { $ne: "Completed" },
        },
      },
      {
        // days passed calculate
        $addFields: {
          daysPassed: {
            $floor: {
              $divide: [
                { $subtract: [today, "$createdAt"] },
                1000 * 60 * 60 * 24,
              ],
            },
          },
        },
      },
      {
        // remaining days
        $addFields: {
          remainingDays: {
            $cond: [
              { $gt: [{ $subtract: ["$timeToComplete", "$daysPassed"] }, 0] },
              { $subtract: ["$timeToComplete", "$daysPassed"] },
              0,
            ],
          },
        },
      },
      {
        // group by project
        $group: {
          _id: "$project",
          totalPendingDays: { $sum: "$remainingDays" },
        },
      },
      {
        // project details (optional but useful)
        $lookup: {
          from: "projects",
          localField: "_id",
          foreignField: "_id",
          as: "project",
        },
      },
      {
        $unwind: "$project",
      },
      {
        // clean response
        $project: {
          _id: 0,
          projectId: "$project._id",
          projectName: "$project.name",
          totalPendingDays: 1,
        },
      },
    ]);

    res.status(200).json({
      message: "Project-wise pending days fetched successfully",
      data,
    });
  } catch (err) {
    res.status(err.statusCode || 500).json({ err: err.message });
  }
};

const getTaskClosedByTeams = async (req, res) => {
  try {
    const tasks = await Task.aggregate([
      {
        $match: {
          status: { $eq: "Completed" },
        },
      },
      {
        $group: {
          _id: "$team",
          totalClosedTasks: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "teams",
          localField: "_id",
          foreignField: "_id",
          as: "team",
        },
      },
      { $unwind: "$team" },
      {
        $project: {
          _id: 0,
          teamId: "$team._id",
          teamName: "$team.name",
          totalClosedTasks: 1,
        },
      },
    ]);

    res.status(200).json({
      message: "Tasks closed by teams fetched successfully",
      tasks,
    });
  } catch (err) {
    res.status(err.statusCode || 500).json({ err: err.message });
  }
};

const getTasksClosedByOwner = async (req, res) => {
  try {
    const tasks = await Task.aggregate([
      {
        $match: {
          status: { $eq: "Completed" },
        },
      },
      {
        $unwind: "$owners",
      },
      {
        $group: {
          _id: "$owners",
          totalClosedTasks: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "owner",
        },
      },
      { $unwind: "$owner" },
      {
        $project: {
          _id: 0,
          ownerId: "$owner._id",
          ownerName: "$owner.name",
          totalClosedTasks: 1,
        },
      },
    ]);

    res
      .status(200)
      .json({ message: "Tasks closed by owner fetched successfully", tasks });
  } catch (err) {
    res.status(err.statusCode || 500).json({ err: err.message });
  }
};

const getTasksClosedByProject = async (req, res) => {
  try {
    const tasks = await Task.aggregate([
      {
        $match: {
          status: { $eq: "Completed" },
        },
      },
      {
        $group: {
          _id: "$project",
          totalClosedTasks: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "projects",
          localField: "_id",
          foreignField: "_id",
          as: "project",
        },
      },
      { $unwind: "$project" },
      {
        $project: {
          _id: 0,
          projectId: "$project._id",
          projectName: "$project.name",
          totalClosedTasks: 1,
        },
      },
    ]);

    res.status(200).json({
      message: "Tasks closed by project fetched successfully.",
      tasks,
    });
  } catch (err) {
    res.status(err.statusCode || 500).json({ err: err.message });
  }
};

const getTasksByStatus = async (req, res) => {
  try {
    const tasks = await Task.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          k: "$_id",
          v: "$count",
        },
      },
      {
        $group: {
          _id: null,
          data: { $push: { k: "$k", v: "$v" } },
        },
      },
      {
        $project: {
          _id: 0,
          data: { $arrayToObject: "$data" },
        },
      },
    ]);

    res.status(200).json({
      message: "Tasks by status fetched successfully",
      tasks: tasks[0]?.data || {},
    });
  } catch (err) {
    res.status(err.statusCode || 500).json({ err: err.message });
  }
};

const getTasksByPriority = async (req, res) => {
  try {
    const tasks = await Task.aggregate([
      {
        $group: {
          _id: "$tags",
          count: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "tags",
          localField: "_id",
          foreignField: "_id",
          as: "tag",
        },
      },
      { $unwind: "$tag" },
      {
        $project: {
          _id: 0,
          tag: "$tag.name",
          count: "$count",
        },
      },
    ]);

    res
      .status(200)
      .json({ message: "Tasks by status fetched successfully.", tasks });
  } catch (err) {
    res.status(err.statusCode || 500).json({ err: err.message });
  }
};

const getLastWeekCreatedAndCompletedTasks = async (req, res) => {
  try {
    const today = new Date();
    const lastWeek = new Date();
    lastWeek.setDate(today.getDate() - 7);

    const tasks = await Task.aggregate([
      {
        $match: {
          $or: [
            { createdAt: { $gte: lastWeek, $lte: today } },
            {
              status: "Completed",
              updatedAt: { $gte: lastWeek, $lte: today },
            },
          ],
        },
      },

      // day + type (Created / Completed)
      {
        $project: {
          day: {
            $dayOfWeek: {
              $cond: [
                { $eq: ["$status", "Completed"] },
                "$updatedAt",
                "$createdAt",
              ],
            },
          },
          type: {
            $cond: [{ $eq: ["$status", "Completed"] }, "Completed", "Created"],
          },
        },
      },

      // count per day + type
      {
        $group: {
          _id: {
            day: "$day",
            type: "$type",
          },
          count: { $sum: 1 },
        },
      },

      // reshape
      {
        $group: {
          _id: "$_id.day",
          data: {
            $push: {
              type: "$_id.type",
              count: "$count",
            },
          },
        },
      },

      // day name + default 0 values
      {
        $project: {
          _id: 0,
          day: {
            $arrayElemAt: [
              ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
              { $subtract: ["$_id", 1] },
            ],
          },
          created: {
            $ifNull: [
              {
                $first: {
                  $filter: {
                    input: "$data",
                    as: "d",
                    cond: { $eq: ["$$d.type", "Created"] },
                  },
                },
              },
              { count: 0 },
            ],
          },
          completed: {
            $ifNull: [
              {
                $first: {
                  $filter: {
                    input: "$data",
                    as: "d",
                    cond: { $eq: ["$$d.type", "Completed"] },
                  },
                },
              },
              { count: 0 },
            ],
          },
        },
      },

      {
        $project: {
          day: 1,
          created: "$created.count",
          completed: "$completed.count",
        },
      },
    ]);

    res.status(200).json({
      message: "Last week Created & Completed tasks fetched successfully",
      tasks,
    });
  } catch (err) {
    res.status(err.statusCode || 500).json({ err: err.message });
  }
};

module.exports = {
  getLastWeekCompletedTasks,
  getProjectWisePendingDays,
  getTaskClosedByTeams,
  getTasksClosedByOwner,
  getTasksClosedByProject,
  getTasksByStatus,
  getTasksByPriority,
  getLastWeekCreatedAndCompletedTasks,
};
