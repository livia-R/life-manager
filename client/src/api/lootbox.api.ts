import { api } from './client';
import type { LootboxRecord } from '../types';

export const lootboxApi = {
  open: (taskId: number) => api.post<{ wish?: any; xp_gained: number; is_fallback: boolean }>('/lootbox/open', { task_id: taskId }),
  getHistory: (limit = 20, offset = 0) => api.get<LootboxRecord[]>(`/lootbox/history?limit=${limit}&offset=${offset}`),
};
