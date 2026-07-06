import type { Task, Project } from '../types/database';
import { Calendar, Flag, CheckCircle2, Circle, Clock, Pencil, Trash2 } from 'lucide-react';

const PRIORITY_CONFIG = {
  low: { label: 'Low', cls: 'text-emerald-400 bg-emerald-400/10' },
  medium: { label: 'Medium', cls: 'text-amber-400 bg-amber-400/10' },
  high: { label: 'High', cls: 'text-red-400 bg-red-400/10' },
};

const STATUS_ICONS = {
  todo: <Circle className="w-5 h-5 text-slate-500" />,
  in_progress: <Clock className="w-5 h-5 text-blue-400" />,
  done: <CheckCircle2 className="w-5 h-5 text-emerald-400" />,
};

interface TaskCardProps {
  task: Task;
  projects: Project[];
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: Task['status']) => void;
}

export default function TaskCard({ task, projects: _projects, onEdit, onDelete, onStatusChange }: TaskCardProps) {
  const priority = PRIORITY_CONFIG[task.priority];
  const isOverdue = task.due_date && task.status !== 'done' && new Date(task.due_date) < new Date();

  const cycleStatus = () => {
    const order: Task['status'][] = ['todo', 'in_progress', 'done'];
    const next = order[(order.indexOf(task.status) + 1) % order.length];
    onStatusChange(task.id, next);
  };

  return (
    <div className={`group bg-slate-800/60 hover:bg-slate-800 border border-slate-700/50 hover:border-slate-600 rounded-xl p-4 transition-all ${task.status === 'done' ? 'opacity-60' : ''}`}>
      <div className="flex items-start gap-3">
        <button
          onClick={cycleStatus}
          className="mt-0.5 flex-shrink-0 transition-transform hover:scale-110"
          title="Cycle status"
        >
          {STATUS_ICONS[task.status]}
        </button>

        <div className="flex-1 min-w-0">
          <p className={`text-sm font-medium text-slate-100 leading-snug ${task.status === 'done' ? 'line-through text-slate-400' : ''}`}>
            {task.title}
          </p>
          {task.description && (
            <p className="text-xs text-slate-500 mt-1 line-clamp-2">{task.description}</p>
          )}

          <div className="flex flex-wrap items-center gap-2 mt-2.5">
            <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${priority.cls}`}>
              <Flag className="w-3 h-3" />{priority.label}
            </span>

            {task.project && (
              <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-slate-700 text-slate-300">
                <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: (task.project as any).color }} />
                {(task.project as any).name}
              </span>
            )}

            {task.due_date && (
              <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${isOverdue ? 'text-red-400 bg-red-400/10' : 'text-slate-400 bg-slate-700'}`}>
                <Calendar className="w-3 h-3" />
                {new Date(task.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
          <button
            onClick={() => onEdit(task)}
            className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-blue-400/10 rounded-lg transition"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onDelete(task.id)}
            className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
