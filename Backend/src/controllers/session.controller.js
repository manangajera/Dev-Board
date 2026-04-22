import Session from "../models/session.model.js";
import Task from "../models/task.model.js";
const createSession = async (req, res) => {
  try {
    const { project_id, date, duration_minutes, mood, notes } = req.body;

    if (!project_id || !date || !duration_minutes) {
      return res.status(400).json({
        message: "Project ID, Date, and Duration are required fields.",
      });
    }

    const session = await Session.create({
      user_id: req.user._id,
      project_id,
      date,
      duration_minutes,
      mood,
      notes,
    });

    res.status(201).json({
      message: "Session logged successfully",
      data: session,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
const getSessions = async (req, res) => {
  try {
    const query = { user_id: req.user._id };
    const pId = req.query.project_id || req.query.projectId;
    if (pId) {
      query.project_id = pId;
    }

    if (req.query.startDate || req.query.endDate) {
      query.date = {};
      
      if (req.query.startDate) {
        const start = new Date(req.query.startDate);
        start.setHours(0, 0, 0, 0);
        query.date.$gte = start;
      }
      
      if (req.query.endDate) {
        const end = new Date(req.query.endDate);
        end.setHours(23, 59, 59, 999);
        query.date.$lte = end;
      }
    }
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const sessions = await Session.find(query)
      .populate("project_id", "name color") // Merges project details into the response
      .sort({ date: -1 })
      .skip(skip)
      .limit(limit);
    const totalSessions = await Session.countDocuments(query);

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
const searchSessions = async (req, res) => {
  try {
    const searchQuery = req.query.q;

    if (!searchQuery) {
      return res.status(400).json({ message: "Search term 'q' is required in the URL." });
    }
    const sessions = await Session.find({
      user_id: req.user._id,
      $text: { $search: searchQuery }
    })
      .populate("project_id", "name color") 
      .sort({ score: { $meta: "textScore" } }) // This sorts results by relevance matching!
      .limit(20);

    res.status(200).json({
      data: sessions,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
const getSessionById = async (req, res) => {
  try {
    const session = await Session.findOne({
      _id: req.params.id,
      user_id: req.user._id
    }).populate("project_id", "name color");

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }
    const tasks = await Task.find({ session_id: session._id }).sort({ createdAt: 1 });
    res.status(200).json({
      data: {
        ...session.toObject(), // Convert Mongoose document to raw JSON
        tasks // Attaching the tasks array cleanly
      }
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
const updateSession = async (req, res) => {
  try {
    const { date, duration_minutes, mood, notes } = req.body;

    const session = await Session.findOneAndUpdate(
      { _id: req.params.id, user_id: req.user._id },
      { date, duration_minutes, mood, notes },
      { new: true, runValidators: true }
    );

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    res.status(200).json({
      message: "Session updated successfully",
      data: session,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
const deleteSession = async (req, res) => {
  try {
    const session = await Session.findOne({ 
      _id: req.params.id, 
      user_id: req.user._id 
    });

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }
    await Task.deleteMany({ session_id: session._id });
    await session.deleteOne();

    res.status(200).json({
      message: "Session and its linked tasks were deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const sessionController = {
  createSession,
  getSessions,
  searchSessions,
  getSessionById,
  updateSession,
  deleteSession
};

export default sessionController;
