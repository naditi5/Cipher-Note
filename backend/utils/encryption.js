// utils/encryption.js
import crypto from "crypto";

const CONTENT_ALGO = "aes-256-gcm";
const ENVELOPE_SECRET = process.env.ENVELOPE_SECRET; // 64 hex chars (256-bit)

// --- helpers ---
export const genContentKeyHex = () => crypto.randomBytes(32).toString("hex"); // 256-bit

export const encryptAESGCM = (plainText, keyHex) => {
  const key = Buffer.from(keyHex, "hex");
  const iv = crypto.randomBytes(12); // 96-bit for GCM
  const cipher = crypto.createCipheriv(CONTENT_ALGO, key, iv);
  const ciphertext = Buffer.concat([cipher.update(plainText, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return {
    ciphertext: ciphertext.toString("hex"),
    iv: iv.toString("hex"),
    tag: tag.toString("hex"),
  };
};

export const decryptAESGCM = (ciphertextHex, keyHex, ivHex, tagHex) => {
  const key = Buffer.from(keyHex, "hex");
  const iv = Buffer.from(ivHex, "hex");
  const tag = Buffer.from(tagHex, "hex");
  const decipher = crypto.createDecipheriv(CONTENT_ALGO, key, iv);
  decipher.setAuthTag(tag);
  const plaintext = Buffer.concat([
    decipher.update(Buffer.from(ciphertextHex, "hex")),
    decipher.final(),
  ]);
  return plaintext.toString("utf8");
};

// Envelope-encrypt the content key with a server secret (so we don’t store plaintext keys)
export const wrapKeyForStorage = (contentKeyHex) => {
  if (!ENVELOPE_SECRET || ENVELOPE_SECRET.length !== 64) {
    throw new Error("ENVELOPE_SECRET must be a 64-char hex string (256-bit key).");
  }
  const { ciphertext, iv, tag } = encryptAESGCM(contentKeyHex, ENVELOPE_SECRET);
  return JSON.stringify({ ciphertext, iv, tag });
};

export const unwrapKeyFromStorage = (wrappedJson) => {
  if (!ENVELOPE_SECRET || ENVELOPE_SECRET.length !== 64) {
    throw new Error("ENVELOPE_SECRET must be a 64-char hex string (256-bit key).");
  }
  const { ciphertext, iv, tag } = JSON.parse(wrappedJson);
  return decryptAESGCM(ciphertext, ENVELOPE_SECRET, iv, tag); // returns contentKeyHex
};