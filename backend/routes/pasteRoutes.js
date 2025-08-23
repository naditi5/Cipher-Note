import express from "express";
import {
  createPaste,
  getPaste,
  getAllPastes,
  deletePaste,
} from "../controllers/pasteController.js";
const router = express.Router();

// ✅ Create new paste (user optional, so auth is not required)
router.post("/create", createPaste);

// ✅ Get a paste by shortUrl
router.get("/:shortUrl", getPaste);

// ✅ Get all pastes for logged-in user (auth required)
router.get("/user/all", getAllPastes);

// ✅ Delete paste by shortUrl (auth required)
router.delete("/:shortUrl", deletePaste);

export default router;