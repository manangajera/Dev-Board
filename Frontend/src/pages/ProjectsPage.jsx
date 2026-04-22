import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { fetchProjects } from "../api/projectsApi";
import { FolderKanban, Plus, Clock, LayoutGrid, List } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "../utils/cn";
import Modal from "../components/Modal";
import ProjectForm from "../components/ProjectForm";

export default function ProjectsPage() {
  const { projects, isLoading, error } = useSelector((state) => state.projects);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchProjects();
  }, []);

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create New Project"
      >
        <ProjectForm onClose={() => setIsModalOpen(false)} />
      </Modal>
      <div className="flex flex-wrap gap-4 items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary flex items-center gap-2">
            <FolderKanban className="text-accent" />
            My Projects
          </h1>
          <p className="text-text-secondary mt-1">
            Manage and track your coding repositories.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-accent hover:bg-accent-light text-white px-4 py-2 rounded-lg transition-colors active:scale-[0.98]"
        >
          <Plus size={18} />
          New Project
        </button>
      </div>

      {error && (
        <div className="p-4 bg-danger/10 border border-danger/20 rounded-md text-danger">
          Error: {error}
        </div>
      )}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-48 bg-bg-card border border-border rounded-xl animate-shimmer"
            />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-border rounded-xl bg-bg-card">
          <FolderKanban className="mx-auto w-12 h-12 text-text-muted mb-4" />
          <h3 className="text-lg font-medium text-text-primary">
            No projects yet
          </h3>
          <p className="text-text-secondary mt-1 max-w-sm mx-auto mb-6">
            Create a project to start logging your coding sessions and tracking
            your progress.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <Link
              to={`/projects/${project._id}`}
              key={project._id}
              className="bg-bg-card border border-border rounded-xl p-5 hover:border-accent/50 hover:bg-bg-card-hover transition-all group flex flex-col h-full"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: project.color || "#6366f1" }}
                  />
                  <h2 className="text-lg font-bold text-text-primary group-hover:text-accent transition-colors">
                    {project.name}
                  </h2>
                </div>
                <span
                  className={cn(
                    "text-xs px-2 py-1 rounded-full font-medium border",
                    project.status === "active"
                      ? "bg-success/10 text-success border-success/20"
                      : project.status === "planning"
                        ? "bg-info/10 text-info border-info/20"
                        : "bg-text-muted/10 text-text-muted border-border",
                  )}
                >
                  {project.status || "Active"}
                </span>
              </div>

              <p className="text-sm text-text-secondary line-clamp-2 mb-4 flex-1">
                {project.description || "No description provided."}
              </p>

              <div className="flex items-center gap-4 mt-auto pt-4 border-t border-border">
                <div className="flex items-center gap-1.5 text-xs text-text-muted">
                  <Clock size={14} />
                  <span>Last active: recently</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
