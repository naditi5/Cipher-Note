import User from "../models/User.js";
import catchAsyncErrors from "../middleware/catchAsyncErrors.js";
import bcrypt from "bcryptjs";

// @desc Register a new user
export const registerUser = catchAsyncErrors(async (req, res) => {
  const { username, password } = req.body;

  // Check if username already exists
  const existingUser = await User.findOne({ username });
  if (existingUser) {
    return res.status(400).json({ message: "Username already taken" });
  }

  // Hash password before saving
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const user = await User.create({ username, password: hashedPassword });

  res.status(201).json({
    message: "User registered successfully",
    user: { id: user._id, username: user.username },
  });
});

// @desc Login user
export const loginUser = catchAsyncErrors(async (req, res) => {
  const { username, password } = req.body;
  console.log("[DEBUG] Login attempt:", username);

  const user = await User.findOne({ username });
  if (!user) {
    console.log("[DEBUG] User not found:", username);
    return res.status(404).json({ exists: false, message: "User not found" });
  }

  // Compare hashed passwords
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    console.log("[DEBUG] Invalid password for:", username);
    return res.status(401).json({ exists: true, message: "Invalid credentials" });
  }

  console.log("[DEBUG] Login success:", username);

  res.status(200).json({
    message: "Login successful",
    user: { id: user._id, username: user.username }
  });
});

// @desc Check if user exists by username
export const checkUser = catchAsyncErrors(async (req, res) => {
  const { username } = req.params;
  console.log("[DEBUG] Received request to check user:", username);

  const user = await User.findOne({ username });
  if (!user) {
    console.log("[DEBUG] User not found for username:", username);
    return res.status(404).json({ exists: false, message: "User not found" });
  }

  console.log("[DEBUG] User found:", { id: user._id, username: user.username });

  res.status(200).json({
    exists: true,
    user: { id: user._id, username: user.username }
  });
});
