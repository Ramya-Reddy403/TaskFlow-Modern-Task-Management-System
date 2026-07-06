import { useState } from 'react';
import type { Project } from '../types/database';
import { Plus, Pencil, Trash2, FolderOpen } from 'lucide-react';
import ProjectModal from './ProjectModal';

interface ProjectsViewProps {
  projects: Project[];
  onCreateProject: (data: Partial<Project>) => Promise<any>;
  onUpdateProject: (id: string, data: Partial<Project>) => Promise<any>;
  onDeleteProject: (id: string) => Promise<any>;
  taskCounts: Record<string, number>;
}

export default function ProjectsView({
  projects, onCreateProject, onUpdateProject, onDeleteProject, taskCounts
}: ProjectsViewProps) {
  const [modal, setModal] = useState<{ open: boolean; project?: Project | null }>({ open: false });

  const handleSave = async (data: Partial<Project>) => {
    if (modal.project) {
      return onUpdateProject(modal.project.id, data);
    }
    return onCreateProject(data);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Projects</h1>
          <p className="text-slate-400 text-sm mt-0.5">{projects.length} project{projects.length !== 1 ? 's' : ''}</p>
        </div>
        <button
          onClick={() => setModal({ open: true, project: null })}
          className="flex items-center gap-2 bg-blue-500 hover:bg-blue-400 text-white font-medium px-4 py-2 rounded-xl text-sm transition shadow-sm shadow-blue-500/30"
        >
          <Plus className="w-4 h-4" />New Project
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="text-center py-20 bg-slate-800/30 border border-slate-700/50 rounded-2xl">
          <FolderOpen className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-500 text-sm mb-3">No projects yet.</p>
          <button
            onClick={() => setModal({ open: true, project: null })}
            className="text-blue-400 hover:text-blue-300 text-sm transition"
          >
            + Create your first project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((p) => (
            <div
              key={p.id}
              className="group bg-slate-800/60 hover:bg-slate-800 border border-slate-700/50 hover:border-slate-600 rounded-2xl p-5 transition-all"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: p.color + '20', border: `1px solid ${p.color}40` }}>
                    <FolderOpen className="w-5 h-5" style={{ color: p.color }} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-100 text-sm">{p.name}</h3>
                    <p className="text-xs text-slate-500">{taskCounts[p.id] ?? 0} tasks</p>
                  </div>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => setModal({ open: true, project: p })}
                    className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-blue-400/10 rounded-lg transition"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onDeleteProject(p.id)}
                    className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {p.description && (
                <p className="text-xs text-slate-500 line-clamp-2">{p.description}</p>
              )}

              <div className="mt-4 pt-4 border-t border-slate-700/50">
                <p className="text-xs text-slate-500">
                  Created {new Date(p.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal.open && (
        <ProjectModal
          project={modal.project}
          onClose={() => setModal({ open: false })}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
