import { api } from './client';

export interface LittleHappiness {
  id: number;
  content: string;
  date: string;
  created_at: string;
}

export const littleHappinessApi = {
  getAll: () => api.get<LittleHappiness[]>('/little-happiness'),
  getByDate: (date: string) => api.get<LittleHappiness[]>(`/little-happiness/${date}`),
  create: (content: string, date: string) => 
    api.post<LittleHappiness>('/little-happiness', { content, date }),
  update: (id: number, content: string) => 
    api.put<LittleHappiness>(`/little-happiness/${id}`, { content }),
  delete: (id: number) => api.delete(`/little-happiness/${id}`),
};
