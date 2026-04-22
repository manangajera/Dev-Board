import Session from "../models/session.model.js";
import Project from "../models/project.model.js";
export const getOverview = async (req, res) => {
  try {
    const userId = req.user._id;
    const total_projects = await Project.countDocuments({ user_id: userId });
    const aggregatedStats = await Session.aggregate([
      { $match: { user_id: userId } },
      {
        $group: {
          _id: null,
          total_sessions: { $sum: 1 },
          total_minutes: { $sum: "$duration_minutes" },
          avg_mood: { $avg: "$mood" },
        },
      },
    ]);

    const stats = aggregatedStats[0] || {
      total_sessions: 0,
      total_minutes: 0,
      avg_mood: 0,
    };

    if (stats.avg_mood) {
      stats.avg_mood = Math.round(stats.avg_mood * 10) / 10;
    }
    const uniqueDays = await Session.aggregate([
      { $match: { user_id: userId } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
        },
      },
      { $sort: { _id: -1 } }, // Descending (newest first)
    ]);

    let currentStreak = 0;
    let longestStreak = 0;

    if (uniqueDays.length > 0) {
      const days = uniqueDays.map((d) => d._id);
      
      const today = new Date();
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      
      const todayStr = today.toISOString().split("T")[0];
      const yesterdayStr = yesterday.toISOString().split("T")[0];
      let isCurrentStreakActive = days[0] === todayStr || days[0] === yesterdayStr;
      
      let tempStreak = 0;
      let prevDate = null;

      for (let i = 0; i < days.length; i++) {
        const currDate = new Date(days[i]);
        if (!prevDate) {
          tempStreak = 1;
        } else {
          const diffTime = Math.abs(prevDate - currDate);
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

          if (diffDays === 1) {
            tempStreak++;
          } else {
            if (isCurrentStreakActive && currentStreak === 0) {
              currentStreak = tempStreak;
            }
            if (tempStreak > longestStreak) longestStreak = tempStreak;
            tempStreak = 1;
          }
        }
        prevDate = currDate;
      }
      if (isCurrentStreakActive && currentStreak === 0) currentStreak = tempStreak;
      if (tempStreak > longestStreak) longestStreak = tempStreak;
    }

    res.status(200).json({
      data: {
        total_projects,
        total_sessions: stats.total_sessions,
        total_minutes: stats.total_minutes,
        avg_mood: stats.avg_mood,
        current_streak: currentStreak,
        longest_streak: longestStreak,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
export const getDaily = async (req, res) => {
  try {
    const userId = req.user._id;
    const days = parseInt(req.query.days) || 30;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const dailyData = await Session.aggregate([
      {
        $match: {
          user_id: userId,
          date: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
          minutes: { $sum: "$duration_minutes" },
          sessions: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);
    const result = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];

      const found = dailyData.find((item) => item._id === dateStr);
      result.push({
        date: dateStr,
        minutes: found ? found.minutes : 0,
        sessions: found ? found.sessions : 0,
      });
    }

    res.status(200).json({ data: result });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
export const getWeekly = async (req, res) => {
  try {
    const userId = req.user._id;

    const now = new Date();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(now.getDate() - 7);
    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(now.getDate() - 14);

    const thisWeekStats = await Session.aggregate([
      { $match: { user_id: userId, date: { $gte: sevenDaysAgo, $lte: now } } },
      { $group: { _id: null, minutes: { $sum: "$duration_minutes" }, sessions: { $sum: 1 } } },
    ]);

    const lastWeekStats = await Session.aggregate([
      { $match: { user_id: userId, date: { $gte: fourteenDaysAgo, $lt: sevenDaysAgo } } },
      { $group: { _id: null, minutes: { $sum: "$duration_minutes" }, sessions: { $sum: 1 } } },
    ]);

    const thisWeek = thisWeekStats[0] || { minutes: 0, sessions: 0 };
    const lastWeek = lastWeekStats[0] || { minutes: 0, sessions: 0 };

    res.status(200).json({
      data: {
        thisWeek,
        lastWeek,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
export const getHeatmap = async (req, res) => {
  try {
    const userId = req.user._id;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 365);

    const heatmapData = await Session.aggregate([
      {
        $match: {
          user_id: userId,
          date: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
          minutes: { $sum: "$duration_minutes" },
          sessions: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          date: "$_id",
          minutes: 1,
          sessions: 1,
        },
      },
      { $sort: { date: 1 } },
    ]);

    res.status(200).json({ data: heatmapData });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
export const getTechStack = async (req, res) => {
  try {
    const userId = req.user._id;

    const techStackData = await Session.aggregate([
      { $match: { user_id: userId } },
      {
        $lookup: {
          from: "projects",
          localField: "project_id",
          foreignField: "_id",
          as: "project",
        },
      },
      { $unwind: "$project" },
      { $unwind: "$project.tech_stack" },
      {
        $group: {
          _id: "$project.tech_stack",
          total_minutes: { $sum: "$duration_minutes" },
        },
      },
      {
        $project: {
          _id: 0,
          name: "$_id",
          total_minutes: 1,
        },
      },
      { $sort: { total_minutes: -1 } },
    ]);

    res.status(200).json({ data: techStackData });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
