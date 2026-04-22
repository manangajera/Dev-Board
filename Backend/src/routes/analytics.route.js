import { Router } from "express";
import { protect } from "../middleware/auth.middleware.js";
import {
  getOverview,
  getDaily,
  getWeekly,
  getHeatmap,
  getTechStack,
} from "../controllers/analytics.controller.js";

const router = Router();
router.use(protect);

router.get("/overview", getOverview);
router.get("/daily", getDaily);
router.get("/weekly", getWeekly);
router.get("/heatmap", getHeatmap);
router.get("/techstack", getTechStack);

export default router;
