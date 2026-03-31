import express from "express";
import { cropRecm, fertilizerRecm } from "../controllers/croprecomadition.controller.js";

const router = express.Router();

// Crop recommendation
router.post("/crop", cropRecm);

// Fertilizer recommendation
router.post("/fertilizer", fertilizerRecm);

export default router;