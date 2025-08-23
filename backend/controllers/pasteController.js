import * as pasteService from "../services/pasteService.js";
import catchAsyncErrors from "../middleware/catchAsyncErrors.js";

// Create a paste
export const createPaste = catchAsyncErrors(async (req, res) => {
  return pasteService.createPaste(req, res);
});

// Get paste by shortUrl
export const getPaste = catchAsyncErrors(async (req, res) => {
  return pasteService.getPaste(req, res);
});

// Delete paste
export const deletePaste = catchAsyncErrors(async (req, res) => {
  return pasteService.deletePaste(req, res);
});

// Get all pastes (user-specific or public)
export const getAllPastes = catchAsyncErrors(async (req, res) => {
  return pasteService.getAllPastes(req, res);
});
