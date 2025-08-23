import express from "express";
import { registerUser, checkUser, loginUser } from "../controllers/userController.js";
import { validateUserInput } from "../middleware/validateUser.js";

const router = express.Router();

// POST /api/users/register → create user
router.post("/register", validateUserInput, registerUser);

// POST /api/users/login → login user
router.post("/login", loginUser);

// GET /api/users/:username → check if user exists
router.get("/:username", checkUser);

export default router;