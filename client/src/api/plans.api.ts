import { api } from './client';
import type { Plan } from '../types';

export const plansApi = {
  getAll: (type?: string, status?: string) => {
    const params = new URLSearchParams();
    if (type) params.set('type', type);
    if (status) params.set('status', status);
    return api.get<Plan[]>(`/plans?${params}`);
  },
  getAllCompleted: () => api.get<Plan[]>('/plans/completed'),
  getByMandalaCellRef: (cellRef: string) => {
    return api.get<Plan[]>(`/plans?mandala_cell_ref=${cellRef}`);
  },
  get: (id: number) => api.get<Plan>(`/plans/${id}`),
  create: (data: Partial<Plan>) => api.post<Plan>('/plans', data),
  update: (id: number, data: Partial<Plan>) => api.put<Plan>(`/plans/${id}`, data),
  delete: (id: number) => api.delete(`/plans/${id}`),
  complete: (id: number) => api.post<Plan>(`/plans/${id}/complete`),
  getYearlyProgress: (year: number) => api.get<any>(`/plans/yearly/${year}/progress`),
  getMonthlyContributions: (year: number, month: number) => api.get<any>(`/plans/monthly/${year}/${month}/contributions`),
};
