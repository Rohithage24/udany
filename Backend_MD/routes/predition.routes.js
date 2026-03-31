import express from "express";
import savePrediction from "../controllers/predition.controller.js";

const router = express.Router();

router.post("/predition", savePrediction);

export default router;