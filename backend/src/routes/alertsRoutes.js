import { Router } from "express";
import {
  getAlerts,
  getAlertById,
  createAlert,
  updateAlert,
  deleteAlert,
  getAdminStats,
  getTeacherStats,
} from "../controllers/alertsController.js";

const router = Router();

// Importante: las rutas de /stats van ANTES de /:id para que Express
// no confunda "stats" con un id de alerta.
router.get("/stats/admin", getAdminStats);
router.get("/stats/teacher", getTeacherStats);

router.get("/", getAlerts);
router.get("/:id", getAlertById);
router.post("/", createAlert);
router.put("/:id", updateAlert);
router.delete("/:id", deleteAlert);

export default router;
