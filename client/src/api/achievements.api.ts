import { api } from './client';
import type { Achievement } from '../types';

export const achievementsApi = {
  getAll: () => api.get<Achievement[]>('/achievements'),
  create: (data: { title: string; description?: string; category?: string; achieved_at: string }) =>
    api.post<Achievement>('/achievements', data),
  update: (id: number, data: Partial<Achievement>) =>
    api.put<Achievement>(`/achievements/${id}`, data),
  delete: (id: number) =>
    api.delete(`/achievements/${id}`),
};
