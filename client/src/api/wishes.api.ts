import { api } from './client';
import type { Wish } from '../types';

export const wishesApi = {
  getAll: (status?: string) => {
    const params = status ? `?status=${status}` : '';
    return api.get<Wish[]>(`/wishes${params}`);
  },
  get: (id: number) => api.get<Wish>(`/wishes/${id}`),
  create: (data: { title: string; description?: string }) => api.post<Wish>('/wishes', data),
  update: (id: number, data: Partial<Wish>) => api.put<Wish>(`/wishes/${id}`, data),
  delete: (id: number) => api.delete(`/wishes/${id}`),
};
