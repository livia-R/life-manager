import { api } from './client';
import type { Task, CompleteTaskResponse } from '../types';

export const tasksApi = {
  getAll: (parentId?: number, status?: string) => {
    const params = new URLSearchParams();
    if (parentId) params.set('parent_id', String(parentId));
    if (status) params.set('status', status);
    return api.get<Task[]>(`/tasks?${params}`);
  },
  get: (id: number) => api.get<Task>(`/tasks/${id}`),
  getToday: () => api.get<Task[]>('/tasks/today'),
  create: (data: Partial<Task>) => api.post<Task>('/tasks', data),
  update: (id: number, data: Partial<Task>) => api.put<Task>(`/tasks/${id}`, data),
  delete: (id: number) => api.delete(`/tasks/${id}`),
  complete: (id: number) => api.post<CompleteTaskResponse>(`/tasks/${id}/complete`),
};
