import axios from 'axios';
import type { SearchResponse, IndexStatus, Settings, Stats, Skill, BrowseResponse } from '../types';

const api = axios.create({
  baseURL: '/api',
});

// Search
export const searchSkills = async (
  query: string,
  filters?: { type?: string; risk?: string; sort?: string; page?: number }
): Promise<SearchResponse> => {
  const params = new URLSearchParams({ q: query });
  if (filters?.type) params.set('type', filters.type);
  if (filters?.risk) params.set('risk', filters.risk);
  if (filters?.sort) params.set('sort', filters.sort);
  if (filters?.page) params.set('page', String(filters.page));
  const res = await api.get(`/search?${params.toString()}`);
  return res.data;
};

export const getStatus = async (): Promise<IndexStatus> => {
  const res = await api.get('/search/status');
  return res.data;
};

export const reindex = async () => {
  const res = await api.post('/search/reindex');
  return res.data;
};

// Settings
export const getSettings = async (): Promise<Settings> => {
  const res = await api.get('/settings');
  return res.data;
};

export const updateSettings = async (paths: string[]) => {
  const res = await api.post('/settings', { paths });
  return res.data;
};

export const autoDiscover = async () => {
  const res = await api.post('/settings/autodiscover');
  return res.data;
};

// Skills
export const getSkillById = async (id: number): Promise<Skill> => {
  const res = await api.get(`/skills/${id}`);
  return res.data;
};

export const scanSkillById = async (id: number): Promise<any> => {
  const res = await api.get(`/skills/${id}/scan`);
  return res.data;
};

export const getStats = async (): Promise<Stats> => {
  const res = await api.get('/skills/stats');
  return res.data;
};

export const browseSkills = async (params?: {
  page?: number;
  type?: string;
  sort?: string;
}): Promise<BrowseResponse> => {
  const qs = new URLSearchParams();
  if (params?.page) qs.set('page', String(params.page));
  if (params?.type) qs.set('type', params.type);
  if (params?.sort) qs.set('sort', params.sort || 'name');
  const res = await api.get(`/skills/browse?${qs.toString()}`);
  return res.data;
};

export const uploadSkill = async (content: string, filename: string, targetPath?: string) => {
  const res = await api.post('/skills/upload', { content, filename, targetPath });
  return res.data;
};

export const importSkillFromUrl = async (url: string, targetPath?: string) => {
  const res = await api.post('/skills/import', { url, targetPath });
  return res.data;
};
