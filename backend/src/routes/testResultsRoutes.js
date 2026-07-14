import { Router } from "express";
import {
  getTestResults,
  getTestResultById,
  createTestResult,
  updateTestResult,
  deleteTestResult,
} from "../controllers/testResultsController.js";

const router = Router();

router.get("/", getTestResults);
router.get("/:id", getTestResultById);
router.post("/", createTestResult);
router.put("/:id", updateTestResult);
router.delete("/:id", deleteTestResult);

export default router;
