import { api } from './client';

export interface UpupEnergy {
  id: number;
  content: string;
  date: string;
  created_at: string;
}

export const upupEnergyApi = {
  getAll: () => api.get<UpupEnergy[]>('/upup-energy'),
  getByDate: (date: string) => api.get<UpupEnergy[]>(`/upup-energy/${date}`),
  create: (content: string, date: string) => 
    api.post<UpupEnergy>('/upup-energy', { content, date }),
  update: (id: number, content: string) => 
    api.put<UpupEnergy>(`/upup-energy/${id}`, { content }),
  delete: (id: number) => api.delete(`/upup-energy/${id}`),
};
