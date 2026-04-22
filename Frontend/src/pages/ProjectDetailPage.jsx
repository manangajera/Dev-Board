import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { fetchProjectById, removeProject } from "../api/projectsApi";
import { Settings, Trash2, ArrowLeft, Plus, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import ProjectForm from "../components/ProjectForm";
import Modal from "../components/Modal";
import { cn } from "../utils/cn";
import { fetchAllSessions } from "../api/sessionsApi";
import SessionForm from "../components/SessionForm";
import MoodBadge from "../components/MoodBadge";
import Pagination from "../components/Pagination";
import { format } from "date-fns";

export default function ProjectDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { selectedProject, isLoading: projectLoading } = useSelector(
    (state) => state.projects,
  );
  const {
    sessions,
    pagination,
    isLoading: sessionsLoading,
  } = useSelector((state) => state.sessions);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isLogSessionOpen, setIsLogSessionOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    fetchProjectById(id);
  }, [id]);

  useEffect(() => {
    if (id) {
      fetchAllSessions({ projectId: id, page: currentPage });
    }
  }, [id, currentPage]);

  const handleDelete = async () => {
    try {
      await removeProject(id);
      navigate("/projects");
    } catch (err) {
      setIsDeleteModalOpen(false);
    }
  };

  if (projectLoading || !selectedProject) {
    return (
      <div className="max-w-5xl mx-auto flex flex-col gap-8 animate-pulse">
        <div className="h-32 bg-bg-card rounded-xl"></div>
        <div className="h-96 bg-bg-card rounded-xl"></div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in">
      <Link
        to="/projects"
        className="inline-flex items-center gap-2 text-text-secondary hover:text-text-primary transition-colors text-sm font-medium"
      >
        <ArrowLeft size={16} /> Back to Projects
      </Link>
      <div className="bg-bg-card border border-border rounded-2xl p-6 md:p-8 relative overflow-hidden group">
        <div
          className="absolute top-0 right-0 w-64 h-64 opacity-10 rounded-full blur-3xl -mr-20 -mt-20 transition-all group-hover:opacity-20"
          style={{ backgroundColor: selectedProject.color || "#6366f1" }}
        />

        <div className="relative z-10 flex flex-col md:flex-row justify-between gap-6">
          <div>
            <div className="flex items-center gap-4 mb-3">
              <div
                className="w-5 h-5 rounded-md"
                style={{ backgroundColor: selectedProject.color || "#6366f1" }}
              />
              <h1 className="text-3xl font-bold text-text-primary">
                {selectedProject.name}
              </h1>
              <span
                className={cn(
                  "text-xs px-2.5 py-1 rounded-full font-medium border uppercase tracking-wider",
                  selectedProject.status === "active"
                    ? "bg-success/10 text-success border-success/20"
                    : selectedProject.status === "planning"
                      ? "bg-info/10 text-info border-info/20"
                      : "bg-text-muted/10 text-text-muted border-border",
                )}
              >
                {selectedProject.status || "Active"}
              </span>
            </div>

            <p className="text-text-secondary max-w-2xl text-lg mb-6">
              {selectedProject.description || "No description provided."}
            </p>

            <div className="flex flex-wrap gap-2">
              {selectedProject.tech_stack &&
                selectedProject.tech_stack.map((tech) => (
                  <span
                    key={tech}
                    className="px-3 py-1 bg-bg-tertiary border border-border rounded-md text-sm text-text-primary font-medium"
                  >
                    {tech}
                  </span>
                ))}
            </div>
          </div>
          <div className="flex gap-3 md:flex-col shrink-0">
            <button
              onClick={() => setIsEditModalOpen(true)}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-bg-tertiary hover:bg-border text-text-primary rounded-lg transition-colors border border-border"
            >
              <Settings size={18} />
              <span>Edit Project</span>
            </button>
            <button
              onClick={() => setIsDeleteModalOpen(true)}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-danger/10 hover:bg-danger/20 text-danger rounded-lg transition-colors border border-danger/20"
            >
              <Trash2 size={18} />
              <span>Delete</span>
            </button>
          </div>
        </div>
      </div>
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-text-primary">
            Session History
          </h2>
          <button
            onClick={() => setIsLogSessionOpen(true)}
            className="flex items-center gap-2 bg-accent hover:bg-accent-light text-white px-4 py-1.5 rounded-lg transition-colors text-sm font-medium"
          >
            <Plus size={16} /> Log Session
          </button>
        </div>

        {sessionsLoading ? (
          <div className="h-32 bg-bg-card border border-border rounded-xl animate-shimmer" />
        ) : sessions.length === 0 ? (
          <div className="bg-bg-card border border-border rounded-xl p-8 text-center border-dashed">
            <Clock className="mx-auto w-10 h-10 text-text-muted mb-3" />
            <p className="text-text-secondary">
              No sessions logged for this project yet.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {sessions.map((session) => (
              <Link
                key={session._id}
                to={`/sessions/${session._id}`}
                className="flex items-center justify-between bg-bg-card border border-border rounded-xl p-4 hover:border-accent/50 transition-colors group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-bg-primary flex items-center justify-center text-accent shrink-0">
                    <Clock size={18} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-text-primary group-hover:text-accent transition-colors">
                        {format(new Date(session.date), "MMM d, yyyy h:mm a")}
                      </span>
                      <MoodBadge mood={session.mood} />
                    </div>
                    {session.notes && (
                      <p className="text-xs text-text-muted mt-1 line-clamp-1">
                        {session.notes}
                      </p>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm font-bold text-text-primary">
                    {session.duration_minutes}m
                  </span>
                </div>
              </Link>
            ))}
            <Pagination pagination={pagination} onPageChange={setCurrentPage} />
          </div>
        )}
      </div>
      <Modal
        isOpen={isLogSessionOpen}
        onClose={() => setIsLogSessionOpen(false)}
        title="Log New Session"
      >
        <SessionForm
          projectIdObj={selectedProject._id}
          onClose={() => {
            setIsLogSessionOpen(false);
            fetchAllSessions({ projectId: id, page: currentPage });
          }}
        />
      </Modal>
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Project"
      >
        <ProjectForm
          projectToEdit={selectedProject}
          onClose={() => setIsEditModalOpen(false)}
        />
      </Modal>
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Project"
      >
        <div className="space-y-4">
          <p className="text-text-primary">
            Are you sure you want to delete{" "}
            <span className="font-bold text-danger">
              {selectedProject.name}
            </span>
            ?
          </p>
          <p className="text-text-secondary text-sm">
            This action cannot be undone. All coding sessions and tasks
            associated with this project will be permanently deleted!
          </p>

          <div className="pt-4 border-t border-border flex justify-end gap-3 mt-6">
            <button
              onClick={() => setIsDeleteModalOpen(false)}
              className="px-4 py-2 bg-bg-card hover:bg-bg-card-hover text-text-primary rounded-md transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              className="px-4 py-2 bg-danger hover:bg-danger/80 text-white rounded-md transition-colors shadow-lg"
            >
              Yes, Delete Project
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
