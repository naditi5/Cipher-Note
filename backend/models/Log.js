import mongoose from "mongoose";

const logSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    action: {
      type: String,
      enum: ["CREATE_PASTE", "VIEW_PASTE", "DELETE_PASTE", "LOGIN", "SIGNUP"],
      required: true,
    },
    paste: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Paste",
      default: null, // not all logs are tied to a paste
    },
    ipAddress: {
      type: String,
      default: null,
    },
    userAgent: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Log", logSchema);