import { create } from 'zustand';
import type { UserStats } from '../types';
import { statsApi } from '../api/stats.api';

interface AppState {
  userStats: UserStats | null;
  loading: boolean;
  error: string | null;
  fetchStats: () => Promise<void>;
  updateUserStats: (stats: UserStats) => void;
}

export const useAppStore = create<AppState>((set) => ({
  userStats: null,
  loading: false,
  error: null,

  fetchStats: async () => {
    set({ loading: true, error: null });
    try {
      const stats = await statsApi.get();
      set({ userStats: stats, loading: false });
    } catch (err: any) {
      set({ error: err.message, loading: false });
    }
  },

  updateUserStats: (stats: UserStats) => set({ userStats: stats }),
}));
