import { randomUUID } from "node:crypto";
import type {
  CreateSceneInput,
  PaginatedScenesResult,
  Scene,
  SceneCategory,
  SceneQueryOptions,
  UpdateSceneInput,
} from "../types/scene.js";

const CATEGORY_LABELS: Record<SceneCategory, string> = {
  intro: "Вступ",
  main: "Основна частина",
  outro: "Фінал",
};

const initialScenes: Scene[] = [
  {
    id: "sc-01",
    code: "SC-01",
    timecode: "00:00:00:00",
    durationSec: 8,
    category: "intro",
    categoryLabel: CATEGORY_LABELS.intro,
    shotType: "Загальний план",
    status: "Готово",
    summary: "Вступний кадр монтажного столу та відкриття таймлайну проєкту.",
    notes: "Плавний наїзд камери, легкий ambient-саундтрек.",
  },
  {
    id: "sc-02",
    code: "SC-02",
    timecode: "00:00:08:00",
    durationSec: 12,
    category: "intro",
    categoryLabel: CATEGORY_LABELS.intro,
    shotType: "Середній план",
    status: "Готово",
    summary: "Пояснення структури розкадровки й ключових маркерів сцени.",
    notes: "Акцент на таймкоді та переходах між кадрами.",
  },
  {
    id: "sc-03",
    code: "SC-03",
    timecode: "00:00:20:00",
    durationSec: 18,
    category: "main",
    categoryLabel: CATEGORY_LABELS.main,
    shotType: "Крупний план",
    status: "У роботі",
    summary: "Детальний розбір ключового кадру та синхронізації звукових доріжок.",
    notes: "Перевірити таймінг склеювання на таймлайні.",
  },
  {
    id: "sc-04",
    code: "SC-04",
    timecode: "00:00:38:00",
    durationSec: 15,
    category: "main",
    categoryLabel: CATEGORY_LABELS.main,
    shotType: "Динамічний план",
    status: "У роботі",
    summary: "Перехід до кульмінаційної послідовності епізоду.",
    notes: "Додати підказки для монтажера щодо темпу.",
  },
  {
    id: "sc-05",
    code: "SC-05",
    timecode: "00:00:53:00",
    durationSec: 10,
    category: "main",
    categoryLabel: CATEGORY_LABELS.main,
    shotType: "Середній план",
    status: "Чернетка",
    summary: "Проміжна сцена з візуальними нотатками та перевіркою кольорокорекції.",
    notes: "Уточнити референс освітлення перед фінальним рендером.",
  },
  {
    id: "sc-06",
    code: "SC-06",
    timecode: "00:01:03:00",
    durationSec: 9,
    category: "outro",
    categoryLabel: CATEGORY_LABELS.outro,
    shotType: "Загальний план",
    status: "Чернетка",
    summary: "Фінальне згасання кадру та підсумок епізоду.",
    notes: "Плавний fade-out на 1.5 секунди.",
  },
];

let scenesStore: Scene[] = initialScenes.map((item) => ({ ...item }));

export function findAllScenes(options: SceneQueryOptions): PaginatedScenesResult {
  const normalizedSearch = options.search.trim().toLowerCase();

  const filtered = scenesStore.filter((scene) => {
    const matchesCategory = options.category === "all" || scene.category === options.category;
    const matchesSearch =
      normalizedSearch.length === 0 ||
      scene.code.toLowerCase().includes(normalizedSearch) ||
      scene.summary.toLowerCase().includes(normalizedSearch) ||
      scene.shotType.toLowerCase().includes(normalizedSearch);

    return matchesCategory && matchesSearch;
  });

  const sorted = [...filtered].sort((a, b) => {
    let comparison = 0;
    if (options.sortBy === "durationSec") {
      comparison = a.durationSec - b.durationSec;
    } else if (options.sortBy === "timecode") {
      comparison = a.timecode.localeCompare(b.timecode);
    } else {
      comparison = a.code.localeCompare(b.code);
    }
    return options.order === "asc" ? comparison : -comparison;
  });

  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / options.limit));
  const safePage = Math.min(options.page, totalPages);
  const startIndex = (safePage - 1) * options.limit;
  const items = sorted.slice(startIndex, startIndex + options.limit);

  return {
    items,
    pagination: {
      page: safePage,
      limit: options.limit,
      total,
      totalPages,
    },
  };
}

export function findSceneById(id: string): Scene | undefined {
  return scenesStore.find((scene) => scene.id === id);
}

export function createSceneRecord(input: CreateSceneInput): Scene {
  const newScene: Scene = {
    id: `sc-${randomUUID().slice(0, 8)}`,
    code: input.code.trim(),
    timecode: input.timecode.trim(),
    durationSec: input.durationSec,
    category: input.category,
    categoryLabel: CATEGORY_LABELS[input.category],
    shotType: input.shotType.trim(),
    status: input.status ?? "Чернетка",
    summary: input.summary.trim(),
    notes: input.notes?.trim() ?? "",
  };

  scenesStore.push(newScene);
  return newScene;
}

export function updateSceneRecord(id: string, input: UpdateSceneInput): Scene | undefined {
  const index = scenesStore.findIndex((scene) => scene.id === id);
  if (index === -1) {
    return undefined;
  }

  const current = scenesStore[index];
  if (!current) {
    return undefined;
  }

  const nextCategory = input.category ?? current.category;
  const updated: Scene = {
    ...current,
    code: input.code !== undefined ? input.code.trim() : current.code,
    timecode: input.timecode !== undefined ? input.timecode.trim() : current.timecode,
    durationSec: input.durationSec !== undefined ? input.durationSec : current.durationSec,
    category: nextCategory,
    categoryLabel: CATEGORY_LABELS[nextCategory],
    shotType: input.shotType !== undefined ? input.shotType.trim() : current.shotType,
    status: input.status !== undefined ? input.status : current.status,
    summary: input.summary !== undefined ? input.summary.trim() : current.summary,
    notes: input.notes !== undefined ? input.notes.trim() : current.notes,
  };

  scenesStore[index] = updated;
  return updated;
}

export function deleteSceneRecord(id: string): boolean {
  const initialLength = scenesStore.length;
  scenesStore = scenesStore.filter((scene) => scene.id !== id);
  return scenesStore.length < initialLength;
}