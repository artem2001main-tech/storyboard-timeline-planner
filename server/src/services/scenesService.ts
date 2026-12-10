import {
  createSceneRecord,
  deleteSceneRecord,
  findAllScenes,
  findSceneById,
  updateSceneRecord,
} from "../repositories/scenesRepository.js";
import type {
  CreateSceneInput,
  FilterCategory,
  PaginatedScenesResult,
  Scene,
  SceneQueryOptions,
  SceneSortField,
  SortOrder,
  UpdateSceneInput,
} from "../types/scene.js";

export interface RawQueryInput {
  page?: unknown;
  limit?: unknown;
  category?: unknown;
  search?: unknown;
  sortBy?: unknown;
  order?: unknown;
}

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly details?: unknown;

  constructor(message: string, statusCode: number, details?: unknown) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.details = details;
  }
}

function parsePositiveInt(raw: unknown, fallback: number, max: number): number {
  if (typeof raw !== "string" || raw.trim() === "") {
    return fallback;
  }
  const num = Number(raw);
  if (!Number.isInteger(num) || num < 1) {
    return fallback;
  }
  return Math.min(num, max);
}

function parseFilterCategory(raw: unknown): FilterCategory {
  if (raw === "intro" || raw === "main" || raw === "outro") {
    return raw;
  }
  return "all";
}

function parseSortField(raw: unknown): SceneSortField {
  if (raw === "durationSec" || raw === "timecode" || raw === "code") {
    return raw;
  }
  return "code";
}

function parseSortOrder(raw: unknown): SortOrder {
  if (raw === "desc" || raw === "asc") {
    return raw;
  }
  return "asc";
}

export function buildSceneQueryOptions(query: RawQueryInput): SceneQueryOptions {
  return {
    page: parsePositiveInt(query.page, 1, 1000),
    limit: parsePositiveInt(query.limit, 10, 100),
    category: parseFilterCategory(query.category),
    search: typeof query.search === "string" ? query.search : "",
    sortBy: parseSortField(query.sortBy),
    order: parseSortOrder(query.order),
  };
}

export function listScenes(query: RawQueryInput): PaginatedScenesResult {
  const options = buildSceneQueryOptions(query);
  return findAllScenes(options);
}

export function getSceneById(id: string): Scene {
  const scene = findSceneById(id);
  if (!scene) {
    throw new AppError(`Сцену з ідентифікатором "${id}" не знайдено`, 404);
  }
  return scene;
}

export function createScene(input: CreateSceneInput): Scene {
  return createSceneRecord(input);
}

export function updateScene(id: string, input: UpdateSceneInput): Scene {
  const updated = updateSceneRecord(id, input);
  if (!updated) {
    throw new AppError(`Сцену з ідентифікатором "${id}" не знайдено`, 404);
  }
  return updated;
}

export function deleteScene(id: string): void {
  const deleted = deleteSceneRecord(id);
  if (!deleted) {
    throw new AppError(`Сцену з ідентифікатором "${id}" не знайдено`, 404);
  }
}