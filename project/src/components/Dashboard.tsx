import type { Task, Project } from '../types/database';
import { CheckCircle2, Clock, Circle, TrendingUp, FolderOpen, AlertCircle } from 'lucide-react';

interface DashboardProps {
  tasks: Task[];
  projects: Project[];
  onNewTask: () => void;
}

export default function Dashboard({ tasks, projects, onNewTask }: DashboardProps) {
  const todo = tasks.filter((t) => t.status === 'todo');
  const inProgress = tasks.filter((t) => t.status === 'in_progress');
  const done = tasks.filter((t) => t.status === 'done');
  const overdue = tasks.filter(
    (t) => t.due_date && t.status !== 'done' && new Date(t.due_date) < new Date()
  );
  const completionRate = tasks.length ? Math.round((done.length / tasks.length) * 100) : 0;

  const recentTasks = [...tasks]
    .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-slate-400 text-sm mt-0.5">Overview of your work</p>
        </div>
        <button
          onClick={onNewTask}
          className="bg-blue-500 hover:bg-blue-400 text-white font-medium px-4 py-2 rounded-xl text-sm transition shadow-sm shadow-blue-500/30"
        >
          + New Task
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'To Do', value: todo.length, icon: <Circle className="w-5 h-5 text-slate-400" />, bg: 'bg-slate-700/50' },
          { label: 'In Progress', value: inProgress.length, icon: <Clock className="w-5 h-5 text-blue-400" />, bg: 'bg-blue-500/10' },
          { label: 'Completed', value: done.length, icon: <CheckCircle2 className="w-5 h-5 text-emerald-400" />, bg: 'bg-emerald-500/10' },
          { label: 'Overdue', value: overdue.length, icon: <AlertCircle className="w-5 h-5 text-red-400" />, bg: 'bg-red-500/10' },
        ].map((stat) => (
          <div key={stat.label} className={`${stat.bg} border border-slate-700/50 rounded-2xl p-4`}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-slate-400">{stat.label}</span>
              {stat.icon}
            </div>
            <p className="text-3xl font-bold text-white">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Completion Progress */}
        <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-blue-400" />
            <h3 className="text-sm font-semibold text-slate-200">Completion Rate</h3>
          </div>
          <div className="text-4xl font-bold text-white mb-2">{completionRate}%</div>
          <div className="w-full bg-slate-700 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-blue-500 to-emerald-400 h-2 rounded-full transition-all duration-500"
              style={{ width: `${completionRate}%` }}
            />
          </div>
          <p className="text-xs text-slate-500 mt-2">{done.length} of {tasks.length} tasks done</p>
        </div>

        {/* Projects */}
        <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <FolderOpen className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-semibold text-slate-200">Projects</h3>
          </div>
          {projects.length === 0 ? (
            <p className="text-sm text-slate-500">No projects yet.</p>
          ) : (
            <div className="space-y-2">
              {projects.slice(0, 4).map((p) => {
                const count = tasks.filter((t) => t.project_id === p.id).length;
                return (
                  <div key={p.id} className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: p.color }} />
                    <span className="text-sm text-slate-300 flex-1 truncate">{p.name}</span>
                    <span className="text-xs text-slate-500">{count}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Priority breakdown */}
        <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-slate-200 mb-4">Priority Breakdown</h3>
          {['high', 'medium', 'low'].map((p) => {
            const count = tasks.filter((t) => t.priority === p && t.status !== 'done').length;
            const pct = tasks.filter((t) => t.status !== 'done').length
              ? Math.round((count / tasks.filter((t) => t.status !== 'done').length) * 100)
              : 0;
            const colors: Record<string, string> = {
              high: 'bg-red-500',
              medium: 'bg-amber-500',
              low: 'bg-emerald-500',
            };
            return (
              <div key={p} className="mb-3">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400 capitalize">{p}</span>
                  <span className="text-slate-500">{count}</span>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-1.5">
                  <div className={`${colors[p]} h-1.5 rounded-full transition-all`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Tasks */}
      <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-5">
        <h3 className="text-sm font-semibold text-slate-200 mb-4">Recent Activity</h3>
        {recentTasks.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-slate-500 text-sm">No tasks yet.</p>
            <button onClick={onNewTask} className="mt-3 text-blue-400 hover:text-blue-300 text-sm transition">
              Create your first task
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {recentTasks.map((t) => (
              <div key={t.id} className="flex items-center gap-3 py-2 border-b border-slate-700/40 last:border-0">
                <span className="text-xs">
                  {t.status === 'done' ? '✓' : t.status === 'in_progress' ? '◐' : '○'}
                </span>
                <span className={`text-sm flex-1 ${t.status === 'done' ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                  {t.title}
                </span>
                <span className="text-xs text-slate-500">
                  {new Date(t.updated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
