const mongoose = require("mongoose");
const validator = require("validator");

const validationUserData = (newUser) => {
  const { name, email, password } = newUser;
  if (!name) {
    const err = new Error("Name is not valid.");
    err.statusCode = 400;
    throw err;
  } else if (!validator.isEmail(email)) {
    const err = new Error("Email is not valid.");
    err.statusCode = 400;
    throw err;
  } else if (!validator.isStrongPassword(password)) {
    const err = new Error("Please enter a strong Password.");
    err.statusCode = 400;
    throw err;
  }
};

const validationLogin = (loginUser) => {
  const { email, password } = loginUser;
  if (!validator.isEmail(email)) {
    const err = new Error("Email is not valid.");
    err.statusCode = 400;
    throw err;
  }
};

const validateTeamData = (newTeam) => {
  const { name, description } = newTeam;
  if (!name) {
    const err = new Error("Name is not valid.");
    err.statusCode = 400;
    throw err;
  }
};

const validateProjectData = (newProject) => {
  const { name, description } = newProject;
  if (!name) {
    const err = new Error("Project name is not valid.");
    err.statusCode = 400;
    throw err;
  }
};

const validateTagData = (newTag) => {
  const { name } = newTag;
  if (!name) {
    const err = new Error("Please enter valid name.");
    err.statusCode = 400;
    throw err;
  }
};

const validateTaskData = (newTask) => {
  const { name, project, team, owners, tags, timeToComplete } = newTask;
  if (!name) {
    const err = new Error("Task name is invalid.");
    err.statusCode = 400;
    throw err;
  } else if (!project || !mongoose.Types.ObjectId.isValid(project)) {
    const err = new Error("Task project is invalid.");
    err.statusCode = 400;
    throw err;
  } else if (!team || !mongoose.Types.ObjectId.isValid(team)) {
    const err = new Error("Task team is invalid.");
    err.statusCode = 400;
    throw err;
  } else if (
    !owners ||
    owners.length <= 0 ||
    !owners.every((id) => mongoose.Types.ObjectId.isValid(id))
  ) {
    const err = new Error("Task owners are invalid.");
    err.statusCode = 400;
    throw err;
  } else if (
    !tags ||
    tags.length <= 0 ||
    !tags.every((id) => mongoose.Types.ObjectId.isValid(id))
  ) {
    const err = new Error("Task tags are invalid.");
    err.statusCode = 400;
    throw err;
  } else if (!timeToComplete) {
    const err = new Error("Task time to complete is invalid.");
    err.statusCode = 400;
    throw err;
  }
};

module.exports = {
  validationUserData,
  validationLogin,
  validateTeamData,
  validateProjectData,
  validateTagData,
  validateTaskData,
};
