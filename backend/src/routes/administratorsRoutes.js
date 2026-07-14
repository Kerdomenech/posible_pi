import { Router } from "express";
import {
  getAdministrators,
  getAdministratorById,
  createAdministrator,
  deleteAdministrator,
} from "../controllers/administratorsController.js";

const router = Router();

router.get("/", getAdministrators);
router.get("/:id", getAdministratorById);
router.post("/", createAdministrator);
router.delete("/:id", deleteAdministrator);

export default router;
