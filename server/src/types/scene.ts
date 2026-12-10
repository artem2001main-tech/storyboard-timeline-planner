export type SceneCategory = "intro" | "main" | "outro";
export type FilterCategory = "all" | SceneCategory;
export type SceneStatus = "Готово" | "У роботі" | "Чернетка";
export type SceneSortField = "code" | "durationSec" | "timecode";
export type SortOrder = "asc" | "desc";

export interface Scene {
  id: string;
  code: string;
  timecode: string;
  durationSec: number;
  category: SceneCategory;
  categoryLabel: string;
  shotType: string;
  status: SceneStatus;
  summary: string;
  notes: string;
}

export interface CreateSceneInput {
  code: string;
  timecode: string;
  durationSec: number;
  category: SceneCategory;
  shotType: string;
  status?: SceneStatus;
  summary: string;
  notes?: string;
}

export interface UpdateSceneInput {
  code?: string;
  timecode?: string;
  durationSec?: number;
  category?: SceneCategory;
  shotType?: string;
  status?: SceneStatus;
  summary?: string;
  notes?: string;
}

export interface SceneQueryOptions {
  page: number;
  limit: number;
  category: FilterCategory;
  search: string;
  sortBy: SceneSortField;
  order: SortOrder;
}

export interface PaginatedScenesResult {
  items: Scene[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ValidationFieldError {
  field: string;
  message: string;
}