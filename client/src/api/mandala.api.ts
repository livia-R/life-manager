import { api } from './client';
import type { MandalaPlan } from '../types';

export const mandalaApi = {
  get: () => api.get<MandalaPlan>('/mandala'),
  update: (data: Partial<MandalaPlan>) => api.put<MandalaPlan>('/mandala', data),
};
