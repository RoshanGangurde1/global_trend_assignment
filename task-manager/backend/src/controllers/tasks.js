const store = require("../store/tasks");

const getAllTasks = (req, res) => {
  const tasks = store.getAll();
  res.json({ success: true, data: tasks });
};

const createTask = (req, res) => {
  const { title } = req.body;

  if (!title || typeof title !== "string" || !title.trim()) {
    return res.status(400).json({
      success: false,
      error: "title is required and must be a non-empty string",
    });
  }

  if (title.trim().length > 200) {
    return res.status(400).json({
      success: false,
      error: "title must be 200 characters or fewer",
    });
  }

  const task = store.create(title);
  res.status(201).json({ success: true, data: task });
};

const updateTask = (req, res) => {
  const { id } = req.params;
  const { completed, title } = req.body;

  if (completed !== undefined && typeof completed !== "boolean") {
    return res.status(400).json({
      success: false,
      error: "completed must be a boolean",
    });
  }

  if (title !== undefined && (typeof title !== "string" || !title.trim())) {
    return res.status(400).json({
      success: false,
      error: "title must be a non-empty string",
    });
  }

  const task = store.update(id, { completed, title });
  if (!task) {
    return res.status(404).json({ success: false, error: "Task not found" });
  }

  res.json({ success: true, data: task });
};

const deleteTask = (req, res) => {
  const { id } = req.params;
  const deleted = store.remove(id);

  if (!deleted) {
    return res.status(404).json({ success: false, error: "Task not found" });
  }

  res.json({ success: true, message: "Task deleted" });
};

module.exports = { getAllTasks, createTask, updateTask, deleteTask };
