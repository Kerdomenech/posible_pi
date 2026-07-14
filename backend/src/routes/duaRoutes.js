import { Router } from "express";
import {
  getDuas,
  getDuaById,
  createDua,
  updateDua,
  deleteDua,
} from "../controllers/duaController.js";

const router = Router();

router.get("/", getDuas);
router.get("/:id", getDuaById);
router.post("/", createDua);
router.put("/:id", updateDua);
router.delete("/:id", deleteDua);

export default router;
