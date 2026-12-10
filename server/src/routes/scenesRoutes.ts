import { Router } from "express";
import {
  handleCreateScene,
  handleDeleteScene,
  handleGetSceneById,
  handleGetScenes,
  handleUpdateScene,
} from "../controllers/scenesController.js";
import { validateCreateScene, validateUpdateScene } from "../middleware/validateScene.js";

export const scenesRouter = Router();

scenesRouter.get("/", handleGetScenes);
scenesRouter.get("/:id", handleGetSceneById);
scenesRouter.post("/", validateCreateScene, handleCreateScene);
scenesRouter.patch("/:id", validateUpdateScene, handleUpdateScene);
scenesRouter.put("/:id", validateCreateScene, handleUpdateScene);
scenesRouter.delete("/:id", handleDeleteScene);