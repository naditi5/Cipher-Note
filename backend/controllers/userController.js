import jwt from "jsonwebtoken";
import { findUserByUsername, createUser } from "../services/userService.js";
import bcrypt from "bcrypt";


// Register user
export const registerUser = async (req, res) => {
  try {
    const { username, password } = req.body;

    // check if user already exists
    const existingUser = await findUserByUsername(username);

    const allUsers = await User.find();
    console.log("All users in DB:", allUsers);

    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // pass raw password to service (hashing happens inside service)
    const newUser = await createUser(username, password);


    res.status(201).json({ 
      message: "User created successfully", 
      userId: newUser._id // assuming _id from Mongo
    });
  } catch (error) {
    res.status(500).json({ message: "Error creating user", error: error.message });
  }
};

// Check if user exists
export const checkUser = async (req, res) => {
  try {
    const { username } = req.params;
    const user = await findUserByUsername(username);

    console.log("Login attempt for:", username);
    const existingUser = await findUserByUsername(username);
    console.log("User found:", existingUser);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({ message: "User exists", user });
  } catch (error) {
    res.status(500).json({ message: "Error checking user", error: error.message });
  }
};

// Login user
export const loginUser = async (req, res) => {
  try {
    const { username, password } = req.body;

    // find user by username
    const user = await findUserByUsername(username);
    if (!user) {
      return res.status(400).json({ message: "Invalid username or password" });
    }

    // compare passwords
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid username or password" });
    }

    // generate JWT (optional, but recommended)
    const token = jwt.sign(
      { id: user._id, username: user.username },
      process.env.JWT_SECRET || "mysecret", // use .env in real app
      { expiresIn: "1h" }
    );

    res.json({
      message: "Login successful",
      token,
      user: { id: user._id, username: user.username }
    });
  } catch (error) {
    res.status(500).json({ message: "Error logging in", error: error.message });
  }
};