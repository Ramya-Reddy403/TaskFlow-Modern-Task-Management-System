import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { Task, Project, Tag } from '../types/database';

export function useTasks(projectId?: string | null) {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTasks = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    let query = supabase
      .from('tasks')
      .select(`*, project:projects(id, name, color), tags:task_tags(tag:tags(*))`)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (projectId !== undefined) {
      if (projectId === null) {
        query = query.is('project_id', null);
      } else {
        query = query.eq('project_id', projectId);
      }
    }

    const { data } = await query;
    if (data) {
      const normalized = data.map((t: any) => ({
        ...t,
        tags: t.tags?.map((tt: any) => tt.tag).filter(Boolean) ?? [],
      }));
      setTasks(normalized);
    }
    setLoading(false);
  }, [user, projectId]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const createTask = async (task: Partial<Task>) => {
    if (!user) return;
    const { error } = await supabase.from('tasks').insert({
      user_id: user.id,
      title: task.title ?? '',
      description: task.description ?? '',
      status: task.status ?? 'todo',
      priority: task.priority ?? 'medium',
      project_id: task.project_id ?? null,
      due_date: task.due_date ?? null,
    });
    if (!error) fetchTasks();
    return error;
  };

  const updateTask = async (id: string, updates: Partial<Task>) => {
    const { error } = await supabase.from('tasks').update(updates).eq('id', id);
    if (!error) fetchTasks();
    return error;
  };

  const deleteTask = async (id: string) => {
    const { error } = await supabase.from('tasks').delete().eq('id', id);
    if (!error) fetchTasks();
    return error;
  };

  return { tasks, loading, createTask, updateTask, deleteTask, refetch: fetchTasks };
}

export function useProjects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProjects = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data } = await supabase
      .from('projects')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (data) setProjects(data);
    setLoading(false);
  }, [user]);

  useEffect(() => { fetchProjects(); }, [fetchProjects]);

  const createProject = async (project: Partial<Project>) => {
    if (!user) return;
    const { error } = await supabase.from('projects').insert({
      user_id: user.id,
      name: project.name ?? '',
      description: project.description ?? '',
      color: project.color ?? '#3b82f6',
    });
    if (!error) fetchProjects();
    return error;
  };

  const updateProject = async (id: string, updates: Partial<Project>) => {
    const { error } = await supabase.from('projects').update(updates).eq('id', id);
    if (!error) fetchProjects();
    return error;
  };

  const deleteProject = async (id: string) => {
    const { error } = await supabase.from('projects').delete().eq('id', id);
    if (!error) fetchProjects();
    return error;
  };

  return { projects, loading, createProject, updateProject, deleteProject, refetch: fetchProjects };
}

export function useTags() {
  const { user } = useAuth();
  const [tags, setTags] = useState<Tag[]>([]);

  const fetchTags = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase.from('tags').select('*').eq('user_id', user.id);
    if (data) setTags(data);
  }, [user]);

  useEffect(() => { fetchTags(); }, [fetchTags]);

  const createTag = async (name: string, color: string) => {
    if (!user) return;
    const { error } = await supabase.from('tags').insert({ user_id: user.id, name, color });
    if (!error) fetchTags();
    return error;
  };

  return { tags, createTag, refetch: fetchTags };
}
