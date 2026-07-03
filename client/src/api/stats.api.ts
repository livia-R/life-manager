import { api } from './client';
import type { UserStats } from '../types';

export const statsApi = {
  get: () => api.get<UserStats>('/stats'),
};
