import express from "express";
import userController from "../controllers/user.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/register", userController.register);
router.post("/login", userController.login);
router.get("/logout", userController.logout);

router.get("/profile", protect, userController.getProfile);
router.put("/profile/update", protect, userController.updateProfile);
router.patch("/password", protect, userController.changePassword);

export default router;
