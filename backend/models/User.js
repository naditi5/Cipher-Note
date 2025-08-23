import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    password: {
      type: String,
      required: true, // only local auth, so always required
    },
    profilePic: {
      type: String,
      default: null, // optional - can later add cloud storage URL
    },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);