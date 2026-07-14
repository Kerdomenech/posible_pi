import { Router } from "express";
import {
  getCognitiveTasks,
  getCognitiveTaskById,
  createCognitiveTask,
  updateCognitiveTask,
  deleteCognitiveTask,
} from "../controllers/cognitiveTasksController.js";

const router = Router();

router.get("/", getCognitiveTasks);
router.get("/:id", getCognitiveTaskById);
router.post("/", createCognitiveTask);
router.put("/:id", updateCognitiveTask);
router.delete("/:id", deleteCognitiveTask);

export default router;
