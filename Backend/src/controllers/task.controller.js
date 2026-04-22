import Task from "../models/task.model.js";
import Session from "../models/session.model.js";

// POST /api/tasks
// Create a new task checklist item tied to a specific session
const createTask = async (req, res) => {
  try {
    const { session_id, title, type } = req.body;

    if (!session_id || !title || !type) {
      return res.status(400).json({
        message: "Session ID, title, and type are required to log a task.",
      });
    }

    // Creates the distinct checkbox item linked directly to the session block
    const task = await Task.create({
      session_id,
      title,
      type
    });

    res.status(201).json({
      message: "Task item successfully created",
      data: task,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// HELPER: Verifies the logged-in user owns the parent session of the task
// (Add this right above updateTask)
const verifyTaskOwnership = async (taskId, userId) => {
  const task = await Task.findById(taskId);
  if (!task) return null;
  // Make sure the session this task belongs to is actually owned by the user
  const session = await Session.findOne({ _id: task.session_id, user_id: userId });
  return session ? task : null;
};

// PUT /api/tasks/:id
// Update a task's text or type
const updateTask = async (req, res) => {
  try {
    const task = await verifyTaskOwnership(req.params.id, req.user._id);
    if (!task) return res.status(404).json({ message: "Task not found or unauthorized" });

    task.title = req.body.title || task.title;
    task.type = req.body.type || task.type;
    await task.save();

    res.status(200).json({ message: "Task updated successfully", data: task });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/tasks/:id
// Completely remove a checklist task
const deleteTask = async (req, res) => {
  try {
    const task = await verifyTaskOwnership(req.params.id, req.user._id);
    if (!task) return res.status(404).json({ message: "Task not found or unauthorized" });

    await task.deleteOne();
    
    res.status(200).json({ message: "Task deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PATCH /api/tasks/:id/toggle
// Magically flip the "completed" boolean on a task from true -> false or false -> true
const toggleTaskStatus = async (req, res) => {
  try {
    const task = await verifyTaskOwnership(req.params.id, req.user._id);
    if (!task) return res.status(404).json({ message: "Task not found or unauthorized" });

    // This flips whatever the current state is!
    task.completed = !task.completed;
    await task.save();

    res.status(200).json({ message: "Task status toggled", data: task });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const taskController = {
  createTask,
  updateTask,
  deleteTask,
  toggleTaskStatus
};

export default taskController;

