import express from "express";
import multer from "multer";
import  uploadImage  from "../controllers/soilReport.controller.js";

const router = express.Router();

// store file in memory
const upload = multer({ storage: multer.memoryStorage() });

router.post("/soil-Report", upload.single("report_image"), uploadImage);

export default router;