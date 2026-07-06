import type { Project } from '../types/database';
import {
  CheckSquare, LayoutDashboard, FolderOpen,
  Plus, LogOut, Trash2, ChevronRight,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface SidebarProps {
  projects: Project[];
  activeView: string;
  activeProjectId: string | null;
  onViewChange: (view: string) => void;
  onProjectSelect: (id: string) => void;
  onNewProject: () => void;
  onDeleteProject: (id: string) => void;
  taskCounts: Record<string, number>;
}

export default function Sidebar({
  projects, activeView, activeProjectId,
  onViewChange, onProjectSelect, onNewProject, onDeleteProject, taskCounts,
}: SidebarProps) {
  const { user, signOut } = useAuth();

  const navItem = (view: string, label: string, icon: React.ReactNode, count?: number) => (
    <button
      key={view}
      onClick={() => onViewChange(view)}
      className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all group ${
        activeView === view && !activeProjectId
          ? 'bg-blue-500/20 text-blue-300 border border-blue-500/20'
          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
      }`}
    >
      {icon}
      <span className="flex-1 text-left">{label}</span>
      {count !== undefined && (
        <span className="text-xs bg-slate-700 text-slate-400 rounded-full px-2 py-0.5 min-w-[24px] text-center">
          {count}
        </span>
      )}
      {activeView === view && !activeProjectId && <ChevronRight className="w-3.5 h-3.5" />}
    </button>
  );

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="p-5 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-500 rounded-xl flex items-center justify-center shadow-sm shadow-blue-500/40">
            <CheckSquare className="w-4.5 h-4.5 text-white w-5 h-5" />
          </div>
          <span className="font-bold text-white text-lg tracking-tight">TaskFlow</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItem('dashboard', 'Dashboard', <LayoutDashboard className="w-4 h-4" />)}
        {navItem('all', 'All Tasks', <CheckSquare className="w-4 h-4" />, taskCounts['all'])}

        <div className="pt-4 pb-2">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-3">Projects</span>
            <button
              onClick={onNewProject}
              className="p-1 text-slate-500 hover:text-blue-400 hover:bg-blue-400/10 rounded-lg transition"
              title="New project"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-0.5">
            {projects.length === 0 && (
              <p className="text-xs text-slate-600 px-3 py-2">No projects yet</p>
            )}
            {projects.map((p) => (
              <div key={p.id} className="group flex items-center gap-2">
                <button
                  onClick={() => onProjectSelect(p.id)}
                  className={`flex-1 flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm transition-all ${
                    activeProjectId === p.id
                      ? 'bg-blue-500/20 text-blue-300 border border-blue-500/20'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: p.color }} />
                  <span className="truncate flex-1 text-left">{p.name}</span>
                  {taskCounts[p.id] !== undefined && (
                    <span className="text-xs bg-slate-700 text-slate-400 rounded-full px-1.5 py-0.5 min-w-[20px] text-center">
                      {taskCounts[p.id]}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => onDeleteProject(p.id)}
                  className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-600 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition flex-shrink-0"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {navItem('projects', 'Manage Projects', <FolderOpen className="w-4 h-4" />)}
      </nav>

      {/* User */}
      <div className="p-4 border-t border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {(user?.user_metadata?.full_name || user?.email || 'U')[0].toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-200 truncate">
              {user?.user_metadata?.full_name || 'User'}
            </p>
            <p className="text-xs text-slate-500 truncate">{user?.email}</p>
          </div>
          <button
            onClick={signOut}
            className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition flex-shrink-0"
            title="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
