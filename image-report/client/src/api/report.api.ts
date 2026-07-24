import axios from 'axios';
import { ReportData, GenerateReportParams } from '../types';

const api = axios.create({
  baseURL: '/api',
});

export async function generateReport(params: GenerateReportParams): Promise<ReportData> {
  const formData = new FormData();
  formData.append('image', params.image);
  formData.append('gender', params.gender);
  formData.append('age', params.age.toString());
  formData.append('stylePreference', JSON.stringify(params.stylePreference));
  if (params.description) {
    formData.append('description', params.description);
  }

  const { data } = await api.post<{ success: boolean; data: ReportData }>('/report/generate', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.data;
}
