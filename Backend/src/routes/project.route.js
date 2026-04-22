import express from "express";
import projectController from "../controllers/project.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();
router.post("/", protect, projectController.createProject);
router.get("/", protect, projectController.getProjects);
router.get("/stats", protect, projectController.getProjectStats);
router.get("/:id", protect, projectController.getProjectById);
router.put("/:id", protect, projectController.updateProject);
router.delete("/:id", protect, projectController.deleteProject);
router.get("/:id/sessions", protect, projectController.getProjectSessions);

export default router;
