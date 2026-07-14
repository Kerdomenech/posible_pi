import { Router } from "express";
import {
  getPiars,
  getPiarById,
  createPiar,
  updatePiar,
  deletePiar,
} from "../controllers/piarController.js";

const router = Router();

router.get("/", getPiars);
router.get("/:id", getPiarById);
router.post("/", createPiar);
router.put("/:id", updatePiar);
router.delete("/:id", deletePiar);

export default router;
