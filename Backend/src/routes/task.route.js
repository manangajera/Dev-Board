import express from "express";
import taskController from "../controllers/task.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

// Route: POST /api/tasks
router.post("/", protect, taskController.createTask);

// Route: PUT /api/tasks/:id
router.put("/:id", protect, taskController.updateTask);

// Route: DELETE /api/tasks/:id
router.delete("/:id", protect, taskController.deleteTask);

// Route: PATCH /api/tasks/:id/toggle
router.patch("/:id/toggle", protect, taskController.toggleTaskStatus);

export default router;
