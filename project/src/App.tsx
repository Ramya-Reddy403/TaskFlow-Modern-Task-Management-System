import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import AuthPage from './pages/AuthPage';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import TaskList from './components/TaskList';
import TaskModal from './components/TaskModal';
import ProjectModal from './components/ProjectModal';
import ProjectsView from './components/ProjectsView';
import { useTasks, useProjects, useTags } from './hooks/useData';
import type { Task, Project } from './types/database';
import { Loader2 } from 'lucide-react';

function AppContent() {
  const { user, loading } = useAuth();
  const [activeView, setActiveView] = useState('dashboard');
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [taskModal, setTaskModal] = useState<{ open: boolean; task?: Task | null }>({ open: false });
  const [projectModal, setProjectModal] = useState(false);

  const { tasks: allTasks, loading: tasksLoading, createTask, updateTask, deleteTask } = useTasks();
  const { projects, createProject, updateProject, deleteProject } = useProjects();
  const { tags } = useTags();

  const projectTasks = activeProjectId
    ? allTasks.filter((t) => t.project_id === activeProjectId)
    : allTasks;

  const taskCounts: Record<string, number> = { all: allTasks.length };
  projects.forEach((p) => {
    taskCounts[p.id] = allTasks.filter((t) => t.project_id === p.id).length;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
      </div>
    );
  }

  if (!user) return <AuthPage />;

  if (tasksLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
      </div>
    );
  }

  const handleViewChange = (view: string) => {
    setActiveView(view);
    setActiveProjectId(null);
  };

  const handleProjectSelect = (id: string) => {
    setActiveProjectId(id);
    setActiveView('project');
  };

  const handleNewTask = () => setTaskModal({ open: true, task: null });
  const handleEditTask = (task: Task) => setTaskModal({ open: true, task });

  const handleSaveTask = async (data: Partial<Task>) => {
    if (taskModal.task) {
      return updateTask(taskModal.task.id, data);
    }
    const taskData = activeProjectId ? { ...data, project_id: activeProjectId } : data;
    return createTask(taskData);
  };

  const handleDeleteTask = async (id: string) => {
    await deleteTask(id);
  };

  const handleStatusChange = async (id: string, status: Task['status']) => {
    await updateTask(id, { status });
  };

  const getActiveProject = () => projects.find((p) => p.id === activeProjectId) ?? null;

  const renderMain = () => {
    if (activeView === 'dashboard') {
      return (
        <Dashboard
          tasks={allTasks}
          projects={projects}
          onNewTask={handleNewTask}
        />
      );
    }
    if (activeView === 'projects') {
      return (
        <ProjectsView
          projects={projects}
          onCreateProject={createProject}
          onUpdateProject={updateProject}
          onDeleteProject={deleteProject}
          taskCounts={taskCounts}
        />
      );
    }
    // 'all' or 'project'
    const proj = getActiveProject();
    return (
      <TaskList
        tasks={activeProjectId ? projectTasks : allTasks}
        projects={projects}
        title={proj ? proj.name : 'All Tasks'}
        onNewTask={handleNewTask}
        onEditTask={handleEditTask}
        onDeleteTask={handleDeleteTask}
        onStatusChange={handleStatusChange}
      />
    );
  };

  return (
    <div className="flex min-h-screen bg-slate-900">
      <Sidebar
        projects={projects}
        activeView={activeView}
        activeProjectId={activeProjectId}
        onViewChange={handleViewChange}
        onProjectSelect={handleProjectSelect}
        onNewProject={() => setProjectModal(true)}
        onDeleteProject={deleteProject}
        taskCounts={taskCounts}
      />

      <main className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-4xl mx-auto">
          {renderMain()}
        </div>
      </main>

      {taskModal.open && (
        <TaskModal
          task={taskModal.task}
          projects={projects}
          tags={tags}
          onClose={() => setTaskModal({ open: false })}
          onSave={handleSaveTask}
        />
      )}

      {projectModal && (
        <ProjectModal
          onClose={() => setProjectModal(false)}
          onSave={createProject}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
