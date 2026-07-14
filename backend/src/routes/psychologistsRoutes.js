import { Router } from "express";
import {
  getPsychologists,
  getPsychologistById,
  createPsychologist,
  updatePsychologist,
  deletePsychologist,
} from "../controllers/psychologistsController.js";

const router = Router();

router.get("/", getPsychologists);
router.get("/:id", getPsychologistById);
router.post("/", createPsychologist);
router.put("/:id", updatePsychologist);
router.delete("/:id", deletePsychologist);

export default router;
