import cors from "cors";
import cookieParser from "cookie-parser";
import express from "express";

// 1. Import all the routes we just built!
import userRouter from "./routes/user.route.js";
import projectRouter from "./routes/project.route.js";
import sessionRouter from "./routes/session.route.js";
import taskRouter from "./routes/task.route.js";
import analyticsRouter from "./routes/analytics.route.js";

const app = express();

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser()); // Fixed: Added () so the middleware actually invokes

// 2. Register the routes to their specific URL paths
app.use("/api/users", userRouter);
app.use("/api/projects", projectRouter);
app.use("/api/sessions", sessionRouter);
app.use("/api/tasks", taskRouter);
app.use("/api/analytics", analyticsRouter);

export default app;
