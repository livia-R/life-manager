import { api } from './client';
import type { YearlyReport } from '../types';

export const reportsApi = {
  get: (year: number) => api.get<YearlyReport>(`/reports/${year}`),
  generate: (year: number, mode?: 'ai' | 'data_only') =>
    api.post<YearlyReport>(`/reports/${year}/generate`, { mode }),
  checkAvailability: () => api.get<{ available: boolean; days_until: number }>('/reports/current/available'),
};
