import { Router } from "express";
import {
  getHabilitacionesTest,
  getHabilitacionTestById,
  createHabilitacionTest,
  updateHabilitacionTest,
  deleteHabilitacionTest,
} from "../controllers/habilitacionesTestController.js";

const router = Router();

router.get("/", getHabilitacionesTest);
router.get("/:id", getHabilitacionTestById);
router.post("/", createHabilitacionTest);
router.put("/:id", updateHabilitacionTest);
router.delete("/:id", deleteHabilitacionTest);

export default router;
