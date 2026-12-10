export type SceneCategory = "intro" | "main" | "outro";
export type FilterCategory = "all" | SceneCategory;
export type SceneStatus = "Готово" | "У роботі" | "Чернетка";
export type ThemeMode = "light" | "dark";
export type FeedbackTopic = "timeline" | "export" | "collaboration" | "other";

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

export interface SceneFilters {
  category: FilterCategory;
  query: string;
}

export type AsyncState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "empty" }
  | { status: "success"; data: T };

export interface ApiResult<T> {
  ok: boolean;
  data: T;
  source: string;
}

export interface FeedbackFormState {
  authorName: string;
  email: string;
  topic: FeedbackTopic;
  message: string;
  agreed: boolean;
}
