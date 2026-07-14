import { Router } from "express";
import { getUsers, getUserById, createUser, updateUser, deleteUser, login } from "../controllers/usersController.js";

const router = Router();

router.get("/", getUsers);
router.get("/:id", getUserById);
router.post("/", createUser);
router.post("/login", login);
router.put("/:id", updateUser);
router.delete("/:id", deleteUser);

export default router;
