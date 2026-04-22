import React, { useState } from 'react';
import { Plus, Check, X, CheckSquare, Trash2, Edit2 } from 'lucide-react';
import { addTask, toggleTask, removeTask, editTask } from '../api/tasksApi';
import { cn } from '../utils/cn';

export default function TaskList({ sessionId, tasks = [] }) {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    setIsSubmitting(true);
    await addTask(sessionId, newTaskTitle);
    setNewTaskTitle('');
    setIsSubmitting(false);
  };

  const startEditing = (task) => {
    setEditingTaskId(task._id);
    setEditTitle(task.title);
  };

  const handleEditSubmit = async (taskId) => {
    if (!editTitle.trim()) {
      setEditingTaskId(null);
      return;
    }
    await editTask(sessionId, taskId, editTitle);
    setEditingTaskId(null);
  };

  const completedCount = tasks.filter(t => t.completed).length;
  const progress = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  return (
    <div className="bg-bg-card border border-border rounded-xl p-6 shadow-sm overflow-hidden flex flex-col h-full">
      <div className="mb-6 shrink-0">
        <div className="flex items-center gap-2 mb-4">
          <CheckSquare className="text-accent" size={20} />
          <h2 className="text-xl font-bold text-text-primary">Session Tasks</h2>
          <div className="ml-auto flex items-center gap-2 bg-bg-primary px-3 py-1 rounded-full border border-border">
            <span className="text-sm font-bold text-text-primary">{completedCount}/{tasks.length}</span>
          </div>
        </div>
        <div className="h-2 w-full bg-bg-primary rounded-full overflow-hidden">
          <div 
            className="h-full bg-success transition-all duration-500 ease-out" 
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
      <form onSubmit={handleAddSubmit} className="flex gap-2 mb-6 shrink-0">
        <input 
          type="text" 
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          placeholder="What did you work on?"
          className="flex-1 bg-bg-primary border border-border rounded-lg px-4 py-2 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
        />
        <button 
          type="submit"
          disabled={isSubmitting || !newTaskTitle.trim()}
          className="bg-bg-primary border border-border hover:bg-border text-text-primary px-4 py-2 rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center h-10 w-10 shrink-0"
        >
          <Plus size={18} />
        </button>
      </form>
      <div className="flex-1 overflow-y-auto pr-2 -mr-2 space-y-2 custom-scrollbar min-h-[200px]">
        {tasks.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-text-muted border-2 border-dashed border-border rounded-lg bg-bg-primary/30 py-8">
            <CheckSquare size={32} className="mb-2 opacity-30" />
            <p className="text-sm font-medium">No tasks recorded.</p>
          </div>
        ) : (
          tasks.map(task => (
            <div 
              key={task._id} 
              className={cn(
                "group flex items-center gap-3 p-3 rounded-lg border transition-all",
                task.completed ? "bg-bg-primary/50 border-transparent" : "bg-bg-primary border-border hover:border-accent/30"
              )}
            >
              <button 
                onClick={() => toggleTask(sessionId, task._id)}
                className={cn(
                  "w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors",
                  task.completed ? "bg-success border-success text-white" : "border-text-muted hover:border-accent"
                )}
              >
                {task.completed && <Check size={14} strokeWidth={3} />}
              </button>
              {editingTaskId === task._id ? (
                <div className="flex-1 flex gap-2 w-full min-w-0">
                  <input 
                    autoFocus
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleEditSubmit(task._id)}
                    className="flex-1 bg-bg-secondary border border-accent rounded px-2 py-1 text-sm text-text-primary min-w-0 font-medium"
                  />
                  <button onClick={() => handleEditSubmit(task._id)} className="text-success hover:bg-success/10 p-1 rounded shrink-0">
                    <Check size={16} />
                  </button>
                  <button onClick={() => setEditingTaskId(null)} className="text-text-muted hover:bg-bg-secondary p-1 rounded shrink-0">
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <span className={cn(
                  "flex-1 text-sm font-medium truncate transition-all",
                  task.completed ? "text-text-muted line-through" : "text-text-primary"
                )}>
                  {task.title}
                </span>
              )}
              {editingTaskId !== task._id && (
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  <button 
                    onClick={() => startEditing(task)}
                    className="p-1.5 text-text-muted hover:text-accent hover:bg-accent/10 rounded-md transition-colors"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button 
                    onClick={() => removeTask(sessionId, task._id)}
                    className="p-1.5 text-text-muted hover:text-danger hover:bg-danger/10 rounded-md transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

    </div>
  );
}
