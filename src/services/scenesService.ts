import type { ApiResult, Scene, SceneCategory, SceneStatus } from "../types/storyboard";

const VALID_CATEGORIES: ReadonlySet<string> = new Set<SceneCategory>(["intro", "main", "outro"]);
const VALID_STATUSES: ReadonlySet<string> = new Set<SceneStatus>([
  "Готово",
  "У роботі",
  "Чернетка",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isValidScene(item: unknown): item is Scene {
  if (!isRecord(item)) return false;

  return (
    typeof item.id === "string" &&
    item.id.trim().length > 0 &&
    typeof item.code === "string" &&
    item.code.trim().length > 0 &&
    typeof item.timecode === "string" &&
    item.timecode.trim().length > 0 &&
    typeof item.durationSec === "number" &&
    Number.isFinite(item.durationSec) &&
    item.durationSec > 0 &&
    typeof item.category === "string" &&
    VALID_CATEGORIES.has(item.category) &&
    typeof item.categoryLabel === "string" &&
    typeof item.shotType === "string" &&
    typeof item.status === "string" &&
    VALID_STATUSES.has(item.status) &&
    typeof item.summary === "string" &&
    typeof item.notes === "string"
  );
}

export function parseScenesPayload(rawData: unknown): Scene[] {
  if (!Array.isArray(rawData)) {
    throw new Error("Очікувався масив сцен у відповіді джерела даних");
  }

  const validScenes: Scene[] = [];
  for (const entry of rawData) {
    if (!isValidScene(entry)) {
      throw new Error("Виявлено запис сцени з некоректною структурою полів");
    }
    validScenes.push(entry);
  }

  return validScenes;
}

export async function fetchScenes(
  url: string,
  signal?: AbortSignal,
): Promise<ApiResult<Scene[]>> {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const payload: unknown = await response.json();
  const scenes = parseScenesPayload(payload);

  return {
    ok: true,
    data: scenes,
    source: url,
  };
}