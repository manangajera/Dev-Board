import express from "express";
import sessionController from "../controllers/session.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();
router.post("/", protect, sessionController.createSession);
router.get("/", protect, sessionController.getSessions);
router.get("/search", protect, sessionController.searchSessions);
router.get("/:id", protect, sessionController.getSessionById);
router.put("/:id", protect, sessionController.updateSession);
router.delete("/:id", protect, sessionController.deleteSession);

export default router;
