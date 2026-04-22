// ---- Core Types ----

export interface Skill {
  id: number;
  title: string;
  titleHighlighted?: string;
  description: string;
  descriptionHighlighted?: string;
  content?: string;
  rawContent?: string;
  snippet?: string;
  snippetHighlighted?: string;
  path: string;
  type: 'Skill' | 'Agent';
  risk: string;
  source: string;
  dateAdded: string;
  tags: string;
  fileSize: number;
  lastModified?: string;
  score?: number;
}

export interface IndexStatus {
  isIndexing: boolean;
  indexedCount: number;
  lastIndexedAt: string | null;
}

export interface SearchResponse {
  results: Skill[];
  total: number;
  page: number;
  totalPages: number;
  status: IndexStatus;
}

export interface BrowseResponse {
  results: Skill[];
  total: number;
  page: number;
  totalPages: number;
}

export interface Stats {
  total: number;
  byType: Record<string, number>;
  byRisk: Record<string, number>;
}

export interface Settings {
  paths: string[];
}

export interface PathValidation {
  path: string;
  valid: boolean;
  error: string | null;
}
