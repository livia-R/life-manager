import { api } from './client';
import type { LifePath } from '@/types';

export const lifePathsApi = {
  getAll: () => api.get<LifePath[]>('/life-paths'),
  getById: (id: number) => api.get<LifePath>(`/life-paths/${id}`),
  create: (data: { title: string; description?: string; mandala_cell_ref?: string; target_date?: string }) =>
    api.post<LifePath>('/life-paths', data),
  update: (id: number, data: Partial<LifePath>) =>
    api.put<LifePath>(`/life-paths/${id}`, data),
  delete: (id: number) => api.delete(`/life-paths/${id}`),
};
