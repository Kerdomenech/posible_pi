import { Router } from "express";
import {
  getPretests,
  getPretestById,
  createPretest,
  updatePretest,
  deletePretest,
} from "../controllers/pretestsController.js";

const router = Router();

router.get("/", getPretests);
router.get("/:id", getPretestById);
router.post("/", createPretest);
router.put("/:id", updatePretest);
router.delete("/:id", deletePretest);

export default router;
