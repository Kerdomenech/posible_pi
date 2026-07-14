import { Router } from "express";
import {
  getHabilitacionesCita,
  getHabilitacionCitaById,
  createHabilitacionCita,
  updateHabilitacionCita,
  deleteHabilitacionCita,
} from "../controllers/habilitacionesCitaController.js";

const router = Router();

router.get("/", getHabilitacionesCita);
router.get("/:id", getHabilitacionCitaById);
router.post("/", createHabilitacionCita);
router.put("/:id", updateHabilitacionCita);
router.delete("/:id", deleteHabilitacionCita);

export default router;
