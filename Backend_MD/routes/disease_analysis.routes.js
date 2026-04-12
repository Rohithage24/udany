
import express from "express";
import multer from "multer";
import uploadImage from "../controllers/disease_analysis.controller.js";

const router = express.Router();
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage: storage });

router.post("/disease-Report", upload.single("file"), uploadImage);

export default router;