import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchAllSessions } from '../api/sessionsApi';
import { fetchProjects } from '../api/projectsApi';
import { Clock, Plus, Filter, LayoutGrid, List } from 'lucide-react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { cn } from '../utils/cn';
import Modal from '../components/Modal';
import SessionForm from '../components/SessionForm';
import Pagination from '../components/Pagination';
import MoodBadge from '../components/MoodBadge';
import { setFilters, resetFilters } from '../store/uiSlice';

export default function SessionsPage() {
  const dispatch = useDispatch();
  const { sessions, isLoading, error, pagination } = useSelector((state) => state.sessions);
  const { filters } = useSelector((state) => state.ui);
  const { projects } = useSelector((state) => state.projects);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (projects.length === 0) fetchProjects();
  }, [projects.length]);

  useEffect(() => {
    fetchAllSessions(filters);
  }, [filters]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    dispatch(setFilters({ [name]: value, page: 1 }));
  };

  const handlePageChange = (page) => {
    dispatch(setFilters({ page }));
  };

  const handleReset = () => {
    dispatch(resetFilters());
  };

  const formatDuration = (mins) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return h > 0 ? `${h}h ${m > 0 ? m + 'm' : ''}` : `${m}m`;
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Log New Session">
        <SessionForm onClose={() => {
          setIsModalOpen(false);
          fetchAllSessions(filters); // refresh list
        }} />
      </Modal>
      <div className="flex flex-wrap gap-4 items-center justify-between pointer-events-auto">
        <div>
          <h1 className="text-2xl font-bold text-text-primary flex items-center gap-2">
            <Clock className="text-accent" />
            Session History
          </h1>
          <p className="text-text-secondary mt-1">Review your logged hours and productivity.</p>
        </div>

        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-accent hover:bg-accent-light text-white px-4 py-2 rounded-lg transition-colors active:scale-[0.98]"
        >
          <Plus size={18} />
          Log Session
        </button>
      </div>
      <div className="bg-bg-card border border-border rounded-xl p-4 flex flex-wrap gap-4 items-center">
        <div className="flex items-center gap-2 text-text-muted">
          <Filter size={18} />
          <span className="text-sm font-medium">Filters:</span>
        </div>
        
        <select 
          name="project_id"
          value={filters.project_id || ''}
          onChange={handleFilterChange}
          className="bg-bg-primary border border-border rounded-md px-3 py-1.5 text-sm text-text-primary focus:ring-2 focus:ring-accent outline-none"
        >
          <option value="">All Projects</option>
          {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
        </select>
        
        <input 
          type="date" 
          name="startDate"
          value={filters.startDate || ''}
          onChange={handleFilterChange}
          className="bg-bg-primary border border-border rounded-md px-3 py-1.5 text-sm text-text-primary focus:ring-2 focus:ring-accent outline-none [color-scheme:dark]" 
        />

        {(filters.project_id || filters.startDate) && (
          <button 
            onClick={handleReset}
            className="text-xs text-accent hover:text-accent-light font-medium underline underline-offset-4 ml-auto"
          >
            Reset Filters
          </button>
        )}
      </div>
      {isLoading ? (
        <div className="space-y-4">
          {[1,2,3].map(i => <div key={i} className="h-24 bg-bg-card border border-border rounded-xl animate-shimmer" />)}
        </div>
      ) : sessions.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-border rounded-xl bg-bg-card">
          <Clock className="mx-auto w-12 h-12 text-text-muted mb-4" />
          <h3 className="text-lg font-medium text-text-primary">No sessions found</h3>
          <p className="text-text-secondary mt-1">Adjust your filters or log a new coding block.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {sessions.map((session) => (
            <Link 
              key={session._id} 
              to={`/sessions/${session._id}`}
              className="block bg-bg-card border border-border rounded-xl p-5 hover:border-accent/50 hover:bg-bg-card-hover transition-all group relative overflow-hidden"
            >
              <div 
                className="absolute left-0 top-0 bottom-0 w-1 opacity-80 group-hover:opacity-100 transition-opacity"
                style={{ backgroundColor: session.project_id?.color || '#6366f1' }}
              />
              
              <div className="flex flex-col sm:flex-row justify-between gap-4">
                <div className="flex-1 pl-2">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-text-muted text-sm font-medium">
                      {format(new Date(session.date), 'MMM d, yyyy • h:mm a')}
                    </span>
                    <MoodBadge mood={session.mood} />
                  </div>
                  
                  <h3 className="text-lg font-bold text-text-primary group-hover:text-accent transition-colors">
                    {session.project_id?.name || 'Unknown Project'}
                  </h3>
                  
                  {session.notes && (
                    <p className="text-text-secondary text-sm mt-2 line-clamp-1 font-mono bg-bg-primary/50 py-1 border-l-2 border-border pl-2 border-l-transparent">
                      {session.notes}
                    </p>
                  )}
                </div>
                
                <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 sm:border-l border-border pt-4 sm:pt-0 sm:pl-6 shrink-0 min-w-[120px]">
                  <span className="text-sm text-text-secondary mb-1">Duration</span>
                  <span className="text-2xl font-bold text-text-primary">
                    {formatDuration(session.duration_minutes)}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {!isLoading && sessions.length > 0 && (
        <Pagination pagination={pagination} onPageChange={handlePageChange} />
      )}
    </div>
  );
}
