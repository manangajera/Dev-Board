import React, { useState, useEffect } from 'react';
import { createSession, updateSession } from '../api/sessionsApi';
import { useSelector, useDispatch } from 'react-redux';
import { fetchProjects } from '../api/projectsApi';
import { Save, Clock, Calendar } from 'lucide-react';

export default function SessionForm({ sessionToEdit, projectIdObj, onClose }) {
  const dispatch = useDispatch();
  const isEditing = !!sessionToEdit;
  
  const { projects } = useSelector((state) => state.projects);

  const [formData, setFormData] = useState({
    project_id: projectIdObj || '',
    duration_minutes: 60,
    mood: 3,
    notes: '',
    date: new Date().toISOString().slice(0,16) // YYYY-MM-DDThh:mm
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (projects.length === 0) {
      fetchProjects();
    }
  }, [projects.length]);

  useEffect(() => {
    if (sessionToEdit) {
      setFormData({
        project_id: sessionToEdit.project_id?._id || sessionToEdit.project_id || '',
        duration_minutes: sessionToEdit.duration_minutes || 60,
        mood: sessionToEdit.mood || 3,
        notes: sessionToEdit.notes || '',
        date: sessionToEdit.date ? new Date(sessionToEdit.date).toISOString().slice(0,16) : new Date().toISOString().slice(0,16)
      });
    }
  }, [sessionToEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      if (isEditing) {
        await updateSession(sessionToEdit._id, formData);
      } else {
        await createSession(formData);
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
        <label className="block text-sm font-medium text-text-secondary mb-1">Project *</label>
        <select 
          required 
          name="project_id"
          value={formData.project_id}
          onChange={handleChange}
          className="w-full px-3 py-2 bg-bg-primary border border-border rounded-md text-text-primary focus:outline-none focus:ring-2 focus:ring-accent" 
        >
          <option value="" disabled>Select a project...</option>
          {projects.map(p => (
             <option key={p._id} value={p._id}>{p.name}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-1">Duration (minutes)</label>
          <div className="relative">
            <Clock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input 
              required
              type="number"
              name="duration_minutes"
              value={formData.duration_minutes}
              onChange={handleChange}
              min="1"
              className="w-full pl-9 pr-3 py-2 bg-bg-primary border border-border rounded-md text-text-primary focus:outline-none focus:ring-2 focus:ring-accent" 
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-1">Date & Time</label>
          <div className="relative">
            <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input 
              required
              type="datetime-local"
              name="date"
              value={formData.date}
              onChange={handleChange}
              className="w-full pl-9 pr-3 py-2 bg-bg-primary border border-border rounded-md text-text-primary focus:outline-none focus:ring-2 focus:ring-accent text-sm [color-scheme:dark]" 
            />
          </div>
        </div>
      </div>

      <div>
        <label className="block flex justify-between text-sm font-medium text-text-secondary mb-2">
          <span>Mood / Energy</span>
          <span className="text-accent">{formData.mood} / 5</span>
        </label>
        <input 
          type="range" 
          name="mood"
          min="1" max="5" step="1"
          value={formData.mood}
          onChange={handleChange}
          className="w-full accent-accent h-2 bg-bg-primary rounded-lg appearance-none cursor-pointer"
        />
        <div className="flex justify-between text-xs text-text-muted mt-1 px-1">
          <span>Terrible</span>
          <span>Great</span>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-text-secondary mb-1">Session Notes</label>
        <textarea 
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          className="w-full px-3 py-2 bg-bg-primary border border-border rounded-md text-text-primary focus:outline-none focus:ring-2 focus:ring-accent resize-none custom-scrollbar font-mono text-sm" 
          rows="4" 
          placeholder="Implemented the auth API, fixed a bug in the header..." 
        />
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
              {isEditing ? 'Update Session' : 'Save Session'}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
