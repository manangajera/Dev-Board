import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { fetchSessionById, removeSession } from '../api/sessionsApi';
import { ArrowLeft, Clock, Calendar, CheckSquare, Trash2, Settings } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '../utils/cn';
import MoodBadge from '../components/MoodBadge';
import Modal from '../components/Modal';
import SessionForm from '../components/SessionForm';
import TaskList from '../components/TaskList';

export default function SessionDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { selectedSession, isLoading } = useSelector((state) => state.sessions);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  useEffect(() => {
    fetchSessionById(id);
  }, [id]);

  const handleDelete = async () => {
    try {
      await removeSession(id);
      navigate('/sessions');
    } catch {
      setIsDeleteModalOpen(false);
    }
  };

  const formatDuration = (mins) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return h > 0 ? `${h}h ${m > 0 ? m + 'm' : ''}` : `${m}m`;
  };

  if (isLoading || !selectedSession) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 animate-pulse">
        <div className="h-48 bg-bg-card rounded-xl" />
        <div className="h-64 bg-bg-card rounded-xl" />
      </div>
    );
  }

  const projectColor = selectedSession.project_id?.color || '#6366f1';

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <Link to="/sessions" className="inline-flex items-center gap-2 text-text-secondary hover:text-text-primary transition-colors text-sm font-medium">
        <ArrowLeft size={16} /> Back to Sessions
      </Link>
      <div className="bg-bg-card border border-border rounded-2xl relative overflow-hidden group p-6 md:p-8">
        <div 
          className="absolute left-0 top-0 bottom-0 w-2 opacity-80"
          style={{ backgroundColor: projectColor }}
        />
        
        <div className="flex flex-col md:flex-row justify-between gap-6 pl-4">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="px-3 py-1 bg-bg-primary border border-border rounded-md text-sm font-medium text-text-primary flex items-center gap-2">
                <Calendar size={14} className="text-text-muted" />
                {format(new Date(selectedSession.date), 'EEEE, MMM d, yyyy')}
              </span>
              <span className="px-3 py-1 bg-bg-primary border border-border rounded-md text-sm font-medium text-text-primary flex items-center gap-2">
                <Clock size={14} className="text-accent" />
                {formatDuration(selectedSession.duration_minutes)}
              </span>
              <MoodBadge mood={selectedSession.mood} />
            </div>

            <h1 className="text-3xl font-bold text-text-primary flex items-center gap-3">
              <Link to={`/projects/${selectedSession.project_id?._id}`} className="hover:underline hover:text-accent transition-colors">
                {selectedSession.project_id?.name || 'Unknown Project'}
              </Link>
            </h1>
            
            {selectedSession.notes ? (
              <div className="mt-6 bg-bg-primary/50 border border-border rounded-lg p-5 font-mono text-sm text-text-secondary whitespace-pre-wrap">
                {selectedSession.notes}
              </div>
            ) : (
              <p className="mt-6 text-text-muted italic">No notes provided for this session.</p>
            )}
          </div>

          <div className="flex gap-3 md:flex-col shrink-0">
            <button 
              onClick={() => setIsEditModalOpen(true)}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-bg-tertiary hover:bg-border text-text-primary rounded-lg transition-colors border border-border"
            >
              <Settings size={18} />
              <span>Edit</span>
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
      <TaskList sessionId={selectedSession._id} tasks={selectedSession.tasks} />
      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit Session">
        <SessionForm sessionToEdit={selectedSession} onClose={() => setIsEditModalOpen(false)} />
      </Modal>

      <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} title="Delete Session">
        <div className="space-y-4">
          <p className="text-text-primary">
            Are you sure you want to delete this session?
          </p>
          <p className="text-text-secondary text-sm">
            This action cannot be undone. Its duration will be removed from your project totals.
          </p>
          <div className="pt-4 border-t border-border flex justify-end gap-3 mt-6">
            <button onClick={() => setIsDeleteModalOpen(false)} className="px-4 py-2 bg-bg-card hover:bg-bg-card-hover text-text-primary rounded-md transition-colors">
              Cancel
            </button>
            <button onClick={handleDelete} className="px-4 py-2 bg-danger hover:bg-danger/80 text-white rounded-md transition-colors shadow-lg">
              Delete Session
            </button>
          </div>
        </div>
      </Modal>

    </div>
  );
}
