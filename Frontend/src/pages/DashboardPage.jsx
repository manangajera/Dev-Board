import React, { useEffect } from "react";
import { useSelector } from "react-redux";
import { fetchProjectStats } from "../api/projectsApi";
import { fetchAllSessions } from "../api/sessionsApi";
import { Link } from "react-router-dom";
import {
  Activity,
  Clock,
  FolderKanban,
  Target,
  TrendingUp,
} from "lucide-react";
import { format } from "date-fns";
import MoodBadge from "../components/MoodBadge";

export default function DashboardPage() {
  const { stats, isLoading: statsLoading } = useSelector(
    (state) => state.projects,
  );
  const { sessions, isLoading: sessionsLoading } = useSelector(
    (state) => state.sessions,
  );

  useEffect(() => {
    fetchProjectStats();
    fetchAllSessions({ page: 1, limit: 5 });
  }, []);
  const totalProjects = stats.length;
  const totalMinutes = stats.reduce(
    (acc, curr) => acc + (curr.total_minutes || 0),
    0,
  );
  const totalHours = Math.floor(totalMinutes / 60);
  const projectsWithMood = stats.filter((s) => s.avg_mood > 0);
  const avgOverallMood = projectsWithMood.length
    ? (
        projectsWithMood.reduce((acc, curr) => acc + curr.avg_mood, 0) /
        projectsWithMood.length
      ).toFixed(1)
    : 0;

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-text-primary">Dashboard</h1>
        <p className="text-text-secondary mt-1">
          Here is the state of your development workflow.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          {
            label: "Total Hours",
            value: `${totalHours}h ${totalMinutes % 60}m`,
            icon: Clock,
            color: "text-accent",
            bg: "bg-accent/10",
          },
          {
            label: "Active Projects",
            value: totalProjects,
            icon: FolderKanban,
            color: "text-primary",
            bg: "bg-primary/10",
          },
          {
            label: "Avg Mood Score",
            value: `${avgOverallMood} / 5`,
            icon: TrendingUp,
            color: "text-success",
            bg: "bg-success/10",
          },
          {
            label: "Session Velocity",
            value: "Active",
            icon: Activity,
            color: "text-info",
            bg: "bg-info/10",
          },
        ].map((stat, i) => (
          <div
            key={i}
            className="bg-bg-card border border-border rounded-2xl p-6 flex flex-col justify-between group hover:border-border-hover transition-colors"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-text-secondary font-medium">
                {stat.label}
              </span>
              <div className={`p-2 rounded-lg ${stat.bg} ${stat.color}`}>
                <stat.icon size={20} />
              </div>
            </div>
            {statsLoading ? (
              <div className="h-8 w-24 animate-shimmer bg-bg-primary rounded"></div>
            ) : (
              <span className="text-3xl font-bold text-text-primary">
                {stat.value}
              </span>
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-bold text-text-primary flex items-center gap-2">
            <Target size={20} className="text-accent" />
            Project Breakdown
          </h2>

          <div className="bg-bg-card border border-border rounded-2xl overflow-hidden">
            {statsLoading ? (
              <div className="p-8 space-y-4">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-16 animate-shimmer bg-bg-primary rounded-lg"
                  ></div>
                ))}
              </div>
            ) : stats.length === 0 ? (
              <div className="text-center py-12 text-text-muted">
                <FolderKanban className="mx-auto w-10 h-10 mb-3 opacity-50" />
                <p>No project data available.</p>
                <Link
                  to="/projects"
                  className="text-accent hover:underline mt-2 inline-block text-sm"
                >
                  Create your first project
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-bg-primary/50 text-text-muted text-sm border-b border-border">
                      <th className="px-6 py-4 font-medium">Project</th>
                      <th className="px-6 py-4 font-medium text-right">
                        Time Invested
                      </th>
                      <th className="px-6 py-4 font-medium text-center">
                        Sessions
                      </th>
                      <th className="px-6 py-4 font-medium text-center">
                        Avg Mood
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {stats.map((p, i) => (
                      <tr
                        key={i}
                        className="hover:bg-bg-primary/30 transition-colors"
                      >
                        <td className="px-6 py-4 font-medium text-text-primary">
                          <div className="flex items-center gap-3">
                            <div
                              className="w-3 h-3 rounded-full shadow-sm"
                              style={{ backgroundColor: p.color }}
                            />
                            {p.name}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right font-mono text-sm text-text-secondary">
                          {Math.floor(p.total_minutes / 60)}h{" "}
                          {p.total_minutes % 60}m
                        </td>
                        <td className="px-6 py-4 text-center text-text-secondary">
                          {p.total_sessions}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="font-bold text-accent">
                            {p.avg_mood ? Number(p.avg_mood).toFixed(1) : "-"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-text-primary flex items-center gap-2">
            <Activity size={20} className="text-accent" />
            Recent Global Feed
          </h2>

          <div className="bg-bg-card border border-border rounded-2xl p-6">
            {sessionsLoading ? (
              <div className="space-y-6">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-12 animate-shimmer bg-bg-primary rounded"
                  ></div>
                ))}
              </div>
            ) : sessions.length === 0 ? (
              <div className="text-center py-8 text-text-muted text-sm border border-dashed border-border rounded-xl">
                No recent sessions globally.
              </div>
            ) : (
              <div className="relative border-l-2 border-bg-primary ml-3 space-y-8">
                {sessions.map((session, i) => (
                  <div key={session._id} className="relative pl-6">
                    <div
                      className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full border-4 border-bg-card"
                      style={{
                        backgroundColor: session.project_id?.color || "#6366f1",
                      }}
                    />

                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between">
                        <Link
                          to={`/projects/${session.project_id?._id}`}
                          className="font-bold text-text-primary text-sm hover:text-accent transition-colors truncate max-w-[150px]"
                        >
                          {session.project_id?.name || "Unknown"}
                        </Link>
                        <span className="text-xs text-text-muted font-medium bg-bg-primary px-2 py-0.5 rounded">
                          {session.duration_minutes}m
                        </span>
                      </div>

                      <p className="text-xs text-text-secondary">
                        {format(new Date(session.date), "MMM d, h:mm a")}
                      </p>
                    </div>
                  </div>
                ))}

                <Link
                  to="/sessions"
                  className="block text-center text-sm font-medium text-accent hover:text-accent-light pt-4 border-t border-border mt-6"
                >
                  View all session history
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
