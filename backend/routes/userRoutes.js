import express from "express";
import { registerUser, checkUser, loginUser } from "../controllers/userController.js";
import { validateUserInput } from "../middleware/validateUser.js";

const router = express.Router();

// Register user
router.post("/register", validateUserInput, registerUser);

// Login user
router.post("/login", loginUser);

// Check if user exists
router.get("/check/:username", checkUser); // <--- more explicit route
// OR keep it but ensure it's always last if you want "/:username"

export default router;