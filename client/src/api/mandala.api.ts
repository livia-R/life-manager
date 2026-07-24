import { api } from './client';
import type { MandalaPlan } from '../types';

export const mandalaApi = {
  get: () => api.get<{ success: boolean; data: MandalaPlan }>('/mandala').then(res => res.data),
  update: (data: Partial<MandalaPlan>) => api.put<{ success: boolean; data: MandalaPlan }>('/mandala', data).then(res => res.data),
};
