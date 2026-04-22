import Project from "../models/project.model.js";
import Session from "../models/session.model.js";
import Task from "../models/task.model.js";
const createProject = async (req, res) => {
  try {
    const { name, description, tech_stack, status, color } = req.body;

    if (!name) {
      return res.status(400).json({
        message: "Project name is required",
      });
    }

    const project = await Project.create({
      user_id: req.user._id, // Comes from `protect` middleware
      name,
      description,
      tech_stack,
      status: status || "active",
      color: color || "#6366f1",
    });

    res.status(201).json({
      message: "Project created successfully",
      data: project,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({ user_id: req.user._id }).sort({ createdAt: -1 });

    res.status(200).json({
      data: projects,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
const getProjectStats = async (req, res) => {
  try {
    /*
        ======================================================================
        EQUIVALENT POSTGRESQL QUERY:
        ======================================================================
        SELECT
          p.id, p.name, p.color, p.status, p.tech_stack,
          COUNT(s.id)                             AS total_sessions,
          COALESCE(SUM(s.duration_minutes), 0)    AS total_minutes,
          ROUND(AVG(s.mood)::NUMERIC, 1)          AS avg_mood,
          MAX(s.date)                             AS last_active,
          MIN(s.date)                             AS first_session
        FROM projects p
        LEFT JOIN sessions s ON p.id = s.project_id
        WHERE p.user_id = $1
        GROUP BY p.id
        ORDER BY total_minutes DESC;
      ======================================================================
    */

    const stats = await Project.aggregate([
      {
        $match: { user_id: req.user._id }
      },
      {
        $lookup: {
          from: "sessions", // the MongoDB collection name is lowercase plural
          localField: "_id",
          foreignField: "project_id",
          as: "sessionsData"
        }
      },
      {
        $project: {
          name: 1,
          color: 1,
          status: 1,
          tech_stack: 1,
          total_sessions: { $size: "$sessionsData" },
          total_minutes: { $sum: "$sessionsData.duration_minutes" },
          avg_mood: { $round: [{ $avg: "$sessionsData.mood" }, 1] },
          last_active: { $max: "$sessionsData.date" },
          first_session: { $min: "$sessionsData.date" }
        }
        
      },
      {
        $sort: { total_minutes: -1 }
      }
    ]);

    res.status(200).json({
      data: stats,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
const getProjectById = async (req, res) => {
  try {
    const project = await Project.findOne({ 
      _id: req.params.id, 
      user_id: req.user._id 
    });

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.status(200).json({
      data: project,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
const updateProject = async (req, res) => {
  try {
    const { name, description, tech_stack, status, color } = req.body;

    const project = await Project.findOneAndUpdate(
      { _id: req.params.id, user_id: req.user._id },
      { name, description, tech_stack, status, color },
      { new: true, runValidators: true }
    );

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.status(200).json({
      message: "Project updated successfully",
      data: project,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findOne({ 
      _id: req.params.id, 
      user_id: req.user._id 
    });

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }
    const sessions = await Session.find({ project_id: project._id });
    const sessionIds = sessions.map(s => s._id);
    if (sessionIds.length > 0) {
      await Task.deleteMany({ session_id: { $in: sessionIds } });
    }
    await Session.deleteMany({ project_id: project._id });
    await project.deleteOne();

    res.status(200).json({
      message: "Project, associated sessions, and tasks deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
const getProjectSessions = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const sessions = await Session.find({ 
      project_id: req.params.id, 
      user_id: req.user._id 
    })
      .sort({ date: -1 }) // Newest first
      .skip(skip)
      .limit(limit);
    const totalSessions = await Session.countDocuments({ 
      project_id: req.params.id, 
      user_id: req.user._id 
    });

    res.status(200).json({
      data: sessions,
      pagination: {
        totalItems: totalSessions,
        currentPage: page,
        totalPages: Math.ceil(totalSessions / limit),
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



const projectController = {
  createProject,
  getProjects,
  getProjectStats,
  getProjectById,
  updateProject,
  deleteProject,
  getProjectSessions
};

export default projectController;
