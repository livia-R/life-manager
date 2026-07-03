import { api } from './client';
import type { Diary } from '../types';

export const diariesApi = {
  getAll: (year?: number, month?: number) => {
    const params = new URLSearchParams();
    if (year) params.set('year', String(year));
    if (month) params.set('month', String(month));
    return api.get<Diary[]>(`/diaries?${params}`);
  },
  getByDate: (date: string) => api.get<Diary>(`/diaries/${date}`),
  createOrUpdate: (data: {
    date: string;
    content?: string;
    mood?: number;
    highlight?: string;
    emotion_embrace?: string;
    emotion_feeling?: string;
    emotion_thoughts?: string;
    emotion_physical?: string;
    little_happiness?: string;
    upup_energy?: string;
  }) => api.post<Diary>('/diaries', data),
  update: (id: number, data: Partial<Diary>) => api.put<Diary>(`/diaries/${id}`, data),
  delete: (id: number) => api.delete(`/diaries/${id}`),
  getStats: (year: number) => api.get<any>(`/diaries/stats/${year}`),
};
