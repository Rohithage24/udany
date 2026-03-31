
import express from "express";
import multer from "multer";
import uploadImage from "../controllers/disease_analysis.controller.js";

const router = express.Router();

// ✅ memoryStorage — buffer in req.file.buffer
const upload = multer({ storage: multer.memoryStorage() });

router.post("/disease-Report", upload.single("file"), uploadImage);

export default router;