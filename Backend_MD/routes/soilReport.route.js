import express from "express";
import multer from "multer";
import  uploadImage  from "../controllers/soilReport.controller.js";

const router = express.Router();

// store file in memory
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage: storage });

router.post("/soil-Report", upload.single("report_image"), uploadImage);

export default router;