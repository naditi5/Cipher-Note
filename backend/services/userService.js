import User from "../models/User.js";
import bcrypt from "bcrypt";

// Find user by username
export const findUserByUsername = async (username) => {
  return await User.findOne({ username: username.trim() });
};

// Create user with hashed password
export const createUser = async (username, password) => {
  const saltRounds = 10; // higher = more secure but slower
  const hashedPassword = await bcrypt.hash(password, saltRounds);

  const user = new User({
    username,
    password: hashedPassword
  });

  return user.save();
};