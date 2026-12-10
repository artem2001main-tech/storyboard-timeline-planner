import type { NextFunction, Request, Response } from "express";
import {
  createScene,
  deleteScene,
  getSceneById,
  listScenes,
  updateScene,
} from "../services/scenesService.js";
import type { CreateSceneInput, UpdateSceneInput } from "../types/scene.js";

export function handleGetScenes(req: Request, res: Response, next: NextFunction): void {
  try {
    const result = listScenes(req.query);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export function handleGetSceneById(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
): void {
  try {
    const scene = getSceneById(req.params.id);
    res.status(200).json(scene);
  } catch (error) {
    next(error);
  }
}

export function handleCreateScene(req: Request, res: Response, next: NextFunction): void {
  try {
    const created = createScene(req.body as CreateSceneInput);
    res.status(201).location(`/api/v1/scenes/${created.id}`).json(created);
  } catch (error) {
    next(error);
  }
}

export function handleUpdateScene(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
): void {
  try {
    const updated = updateScene(req.params.id, req.body as UpdateSceneInput);
    res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
}

export function handleDeleteScene(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
): void {
  try {
    deleteScene(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}