import React, { useState, useEffect } from "react";
import { createProject, updateProject } from "../api/projectsApi";
import {
  Save,
  Link as LinkIcon,
  GitBranch,
  Code2,
  PanelRightInactive,
} from "lucide-react";
import { cn } from "../utils/cn";

const COLORS = [
  "#6366f1",
  "#8b5cf6",
  "#ec4899",
  "#f43f5e",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#14b8a6",
  "#06b6d4",
  "#0ea5e9",
  "#64748b",
  "#78716c",
];

export default function ProjectForm({ projectToEdit, onClose }) {
  const isEditing = !!projectToEdit;

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    color: "#6366f1",
    status: "active",
    tech_stack: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (projectToEdit) {
      setFormData({
        name: projectToEdit.name || "",
        description: projectToEdit.description || "",
        color: projectToEdit.color || "#6366f1",
        status: projectToEdit.status || "active",
        tech_stack: projectToEdit.tech_stack
          ? projectToEdit.tech_stack.join(", ")
          : "",
      });
    }
  }, [projectToEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const payload = {
      ...formData,
      tech_stack: formData.tech_stack
        ? formData.tech_stack
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean)
        : [],
    };

    try {
      if (isEditing) {
        await updateProject(projectToEdit._id, payload);
      } else {
        await createProject(payload);
      }
      onClose();
    } catch (err) {
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div>
        <label className="block text-sm font-medium text-text-secondary mb-1">
          Project Name *
        </label>
        <input
          required
          name="name"
          value={formData.name}
          onChange={handleChange}
          autoFocus
          className="w-full px-3 py-2 bg-bg-primary border border-border rounded-md text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
          placeholder="e.g. Portfolio V2"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-text-secondary mb-1">
          Description
        </label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          className="w-full px-3 py-2 bg-bg-primary border border-border rounded-md text-text-primary focus:outline-none focus:ring-2 focus:ring-accent resize-none custom-scrollbar"
          rows="3"
          placeholder="What is this project about?"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-1">
            Status
          </label>
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="w-full px-3 py-2.5 bg-bg-primary border border-border rounded-md text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
          >
            <option value="active">Active</option>
            <option value="planning">Planning</option>
            <option value="completed">Completed</option>
            <option value="archived">Archived</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-2">
            Identifier Color
          </label>
          <div className="flex flex-wrap gap-2">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, color: c }))}
                className={cn(
                  "w-6 h-6 rounded-full transition-transform",
                  formData.color === c
                    ? "scale-125 ring-2 ring-white/50 ring-offset-2 ring-offset-bg-secondary"
                    : "hover:scale-110",
                )}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-text-secondary mb-1">
          Tech Stack
        </label>
        <div className="relative">
          <Code2
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
          />
          <input
            name="tech_stack"
            value={formData.tech_stack}
            onChange={handleChange}
            className="w-full pl-9 pr-3 py-2 bg-bg-primary border border-border rounded-md text-text-primary focus:outline-none focus:ring-2 focus:ring-accent text-sm"
            placeholder="React, Node.js, Tailwind (comma separated)"
          />
        </div>
      </div>

      <div className="pt-4 border-t border-border flex justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 bg-bg-primary hover:bg-border text-text-primary rounded-md transition-colors font-medium border border-border"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex items-center gap-2 px-6 py-2 bg-accent hover:bg-accent-light text-white rounded-md transition-colors font-medium disabled:opacity-50"
        >
          {isSubmitting ? (
            <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <Save size={18} />
              {isEditing ? "Save Changes" : "Create Project"}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
