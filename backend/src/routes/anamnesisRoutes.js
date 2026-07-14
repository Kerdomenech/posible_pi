import { Router } from "express";
import {
  getAnamnesis,
  getAnamnesisById,
  createAnamnesis,
  updateAnamnesis,
  deleteAnamnesis,
} from "../controllers/anamnesisController.js";

const router = Router();

router.get("/", getAnamnesis);
router.get("/:id", getAnamnesisById);
router.post("/", createAnamnesis);
router.put("/:id", updateAnamnesis);
router.delete("/:id", deleteAnamnesis);

export default router;
