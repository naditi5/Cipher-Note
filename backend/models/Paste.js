import mongoose from "mongoose";

const pasteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: false,
      trim: true,
    },
    content: {
      type: String,
      required: true, // will be stored encrypted
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
    password: {
      type: String, // optional password protection (hashed with bcrypt)
      default: null,
    },
    encryptionKey: {
      type: String, // store encrypted key (not plaintext)
      select: false,
    },
    shortUrl: {
      type: String, // generated with NanoID
      unique: true,
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    expiresAt: {
      type: Date, // TTL expiration
      default: null,
      index: { expires: 0 }, // makes MongoDB auto-delete after this date
    },
    accessLogs: [
      {
        accessedAt: {
          type: Date,
          default: Date.now,
        },
        ip: String, // optional → can log user IP
        userAgent: String, // optional → log browser/device
      },
    ],
  },
  { timestamps: true }
);

// Create TTL index (MongoDB will delete paste after expireAt time)
pasteSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Index for quick search by title
pasteSchema.index({ title: "text" });

export default mongoose.model("Paste", pasteSchema);