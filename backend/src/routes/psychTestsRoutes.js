import { Router } from "express";
import {
  getPsychTests,
  getPsychTestById,
  createPsychTest,
  updatePsychTest,
  deletePsychTest,
} from "../controllers/psychTestsController.js";

const router = Router();

router.get("/", getPsychTests);
router.get("/:id", getPsychTestById);
router.post("/", createPsychTest);
router.put("/:id", updatePsychTest);
router.delete("/:id", deletePsychTest);

export default router;
