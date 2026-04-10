const { v4: uuidv4 } = require("uuid");

// In-memory store — seeded with a couple of example tasks
const tasks = [
  {
    id: uuidv4(),
    title: "Read the project brief",
    completed: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: uuidv4(),
    title: "Set up the development environment",
    completed: false,
    createdAt: new Date().toISOString(),
  },
];

const getAll = () => tasks;

const getById = (id) => tasks.find((t) => t.id === id);

const create = (title) => {
  const task = {
    id: uuidv4(),
    title: title.trim(),
    completed: false,
    createdAt: new Date().toISOString(),
  };
  tasks.push(task);
  return task;
};

const update = (id, fields) => {
  const task = getById(id);
  if (!task) return null;
  if (typeof fields.completed === "boolean") task.completed = fields.completed;
  if (typeof fields.title === "string" && fields.title.trim()) {
    task.title = fields.title.trim();
  }
  return task;
};

const remove = (id) => {
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) return false;
  tasks.splice(index, 1);
  return true;
};

module.exports = { getAll, getById, create, update, remove };
