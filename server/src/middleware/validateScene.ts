import type { NextFunction, Request, Response } from "express";
import type { ValidationFieldError } from "../types/scene.js";

const VALID_CATEGORIES = new Set(["intro", "main", "outro"]);
const VALID_STATUSES = new Set(["Готово", "У роботі", "Чернетка"]);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function validateCreateScene(req: Request, res: Response, next: NextFunction): void {
  if (!isPlainObject(req.body)) {
    res.status(422).json({
      error: "Помилка валідації",
      details: [{ field: "body", message: "Тіло запиту має бути JSON-об’єктом" }],
    });
    return;
  }

  const errors: ValidationFieldError[] = [];
  const { code, timecode, durationSec, category, shotType, status, summary } = req.body;

  if (typeof code !== "string" || code.trim().length < 2) {
    errors.push({ field: "code", message: "Поле code обов’язкове (мінімум 2 символи)" });
  }

  if (typeof timecode !== "string" || timecode.trim().length < 4) {
    errors.push({ field: "timecode", message: "Поле timecode обов’язкове (мінімум 4 символи)" });
  }

  if (typeof durationSec !== "number" || !Number.isFinite(durationSec) || durationSec <= 0) {
    errors.push({ field: "durationSec", message: "Поле durationSec має бути додатним числом" });
  }

  if (typeof category !== "string" || !VALID_CATEGORIES.has(category)) {
    errors.push({
      field: "category",
      message: "Поле category має бути одним із значень: intro, main, outro",
    });
  }

  if (typeof shotType !== "string" || shotType.trim().length < 2) {
    errors.push({ field: "shotType", message: "Поле shotType обов’язкове (мінімум 2 символи)" });
  }

  if (status !== undefined && (typeof status !== "string" || !VALID_STATUSES.has(status))) {
    errors.push({
      field: "status",
      message: "Поле status має бути одним із значень: Готово, У роботі, Чернетка",
    });
  }

  if (typeof summary !== "string" || summary.trim().length < 3) {
    errors.push({ field: "summary", message: "Поле summary обов’язкове (мінімум 3 символи)" });
  }

  if (errors.length > 0) {
    res.status(422).json({
      error: "Помилка валідації",
      details: errors,
    });
    return;
  }

  next();
}

export function validateUpdateScene(req: Request, res: Response, next: NextFunction): void {
  if (!isPlainObject(req.body)) {
    res.status(422).json({
      error: "Помилка валідації",
      details: [{ field: "body", message: "Тіло запиту має бути JSON-об’єктом" }],
    });
    return;
  }

  const errors: ValidationFieldError[] = [];
  const { code, timecode, durationSec, category, shotType, status, summary, notes } = req.body;

  if (code !== undefined && (typeof code !== "string" || code.trim().length < 2)) {
    errors.push({ field: "code", message: "Поле code має містити мінімум 2 символи" });
  }

  if (timecode !== undefined && (typeof timecode !== "string" || timecode.trim().length < 4)) {
    errors.push({ field: "timecode", message: "Поле timecode має містити мінімум 4 символи" });
  }

  if (
    durationSec !== undefined &&
    (typeof durationSec !== "number" || !Number.isFinite(durationSec) || durationSec <= 0)
  ) {
    errors.push({ field: "durationSec", message: "Поле durationSec має бути додатним числом" });
  }

  if (category !== undefined && (typeof category !== "string" || !VALID_CATEGORIES.has(category))) {
    errors.push({
      field: "category",
      message: "Поле category має бути одним із значень: intro, main, outro",
    });
  }

  if (shotType !== undefined && (typeof shotType !== "string" || shotType.trim().length < 2)) {
    errors.push({ field: "shotType", message: "Поле shotType має містити мінімум 2 символи" });
  }

  if (status !== undefined && (typeof status !== "string" || !VALID_STATUSES.has(status))) {
    errors.push({
      field: "status",
      message: "Поле status має бути одним із значень: Готово, У роботі, Чернетка",
    });
  }

  if (summary !== undefined && (typeof summary !== "string" || summary.trim().length < 3)) {
    errors.push({ field: "summary", message: "Поле summary має містити мінімум 3 символи" });
  }

  if (notes !== undefined && typeof notes !== "string") {
    errors.push({ field: "notes", message: "Поле notes має бути рядком" });
  }

  if (errors.length > 0) {
    res.status(422).json({
      error: "Помилка валідації",
      details: errors,
    });
    return;
  }

  next();
}