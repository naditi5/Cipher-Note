import mongoose from "mongoose";

const pasteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: String,
      required: true, // will be stored encrypted
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    password: {
      type: String, // optional password protection (hashed with bcrypt)
      default: null,
    },
    shortUrl: {
      type: String, // generated with NanoID
      unique: true,
      required: true,
    },
    expiresAt: {
      type: Date, // TTL expiration
      default: null,
      index: { expires: 0 }, // makes MongoDB auto-delete after this date
    },
  },
  { timestamps: true }
);

// Index for quick search by title
pasteSchema.index({ title: "text" });

export default mongoose.model("Paste", pasteSchema);