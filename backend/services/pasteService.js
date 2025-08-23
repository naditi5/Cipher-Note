// services/paste.service.js
import { nanoid } from "nanoid";
import bcrypt from "bcrypt";
import Paste from "../models/Paste.js";
import {
  genContentKeyHex,
  encryptAESGCM,
  wrapKeyForStorage,
} from "../utils/encryption.js";
// services/pasteService.js
import catchAsyncErrors from "../middleware/catchAsyncErrors.js";


// POST /api/pastes
// Body: { title?, content, password?, ttlMinutes? }  (title/password optional)
export const createPaste = catchAsyncErrors(async (req, res) => {
  const { title, content, password, ttlMinutes } = req.body;

  // Required: content
  if (!content || typeof content !== "string" || !content.trim()) {
    return res.status(400).json({ message: "Content is required." });
  }

  // Required: user (because your schema requires user)
  const userId = req.user?._id || req.user?.id;
//   if (!userId) {
//     return res.status(401).json({ message: "Authentication required." });
//   }

  // 1) Generate a per-paste 256-bit key and encrypt content (mandatory encryption)
  const contentKeyHex = genContentKeyHex();
  const { ciphertext, iv, tag } = encryptAESGCM(content, contentKeyHex);

  // Store the encrypted payload as a string in `content`
  const encryptedPayload = JSON.stringify({ ciphertext, iv, tag });

  // 2) Wrap (envelope-encrypt) the content key for storage using ENVELOPE_SECRET
  const wrappedKeyJson = wrapKeyForStorage(contentKeyHex); // safe to store in DB

  // 3) Optional password-protection (separate from encryption)
  let hashedPassword = null;
  if (password && typeof password === "string") {
    const saltRounds = 10;
    hashedPassword = await bcrypt.hash(password, saltRounds);
  }

  // 4) Generate a short URL id (retry if collision — rare, but safe)
  let shortUrl = nanoid(8);
  // rudimentary collision avoider
  // eslint-disable-next-line no-constant-condition
  while (await Paste.findOne({ shortUrl })) {
    shortUrl = nanoid(8);
  }

  // 5) TTL support — per your requirement: minutes like 10 => expire in 10 minutes
  let expiresAt = null;
  if (Number.isFinite(ttlMinutes) && ttlMinutes > 0) {
    expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);
  }

  // 6) Create the document with required + optional fields
  const doc = await Paste.create({
    title: title?.trim() || undefined, // optional
    content: encryptedPayload,         // encrypted JSON string
    user: userId,                      // required
    password: hashedPassword,          // optional
    encryptionKey: wrappedKeyJson,     // wrapped (not plaintext)
    shortUrl,                          // required & unique
    expiresAt,                         // optional TTL
    // accessLogs starts empty — will be populated on GET
  });

  return res.status(201).json({
    message: "Paste created",
    id: doc._id,
    shortUrl: doc.shortUrl,
    expiresAt: doc.expiresAt,
    title: doc.title || null,
  });
});

// GET /api/pastes/:shortUrl
export const getPaste = catchAsyncErrors(async (req, res) => {
  const { shortUrl } = req.body;
  const paste = await Paste.findOne({ shortUrl : shortUrl });

  if (!paste) {
    return res.status(404).json({ message: "Paste not found" });
  }

  // log access
  paste.accessLogs.push({
    ip: req.ip,
    userAgent: req.headers["user-agent"],
  });
  await paste.save();

  return res.status(200).json({
    message: "Paste fetched successfully",
    paste,
  });
});

// DELETE /api/pastes/:shortUrl
export const deletePaste = catchAsyncErrors(async (req, res) => {
  const { shortUrl } = req.body;
  const paste = await Paste.findOneAndDelete({ shortUrl : shortUrl });

  if (!paste) {
    return res.status(404).json({ message: "Paste not found" });
  }

  return res.status(200).json({ message: "Paste deleted successfully" });
});

// GET /api/pastes
export const getAllPastes = catchAsyncErrors(async (req, res) => {
  const userId = req.user?._id || req.user?.id;
  const query = userId ? { user: userId } : {};

  const pastes = await Paste.find(query).sort({ createdAt: -1 });

  return res.status(200).json({
    count: pastes.length,
    pastes,
  });
});