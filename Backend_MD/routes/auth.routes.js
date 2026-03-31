// routes/auth.routes.js

import express from "express";
import rateLimit from "express-rate-limit";
import {
  sendOtp,
  verifyOtp,
  loginWithEmail,
  logout,
} from "../controllers/auth.controller.js";
import authMiddleware from "../middlewares/authMiddleware.js";

const router = express.Router();

// ── Rate Limiters ─────────────────────────────────────────────────────────────

// Max 5 OTP requests per IP per 15 minutes
const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: {
    success: false,
    message: "Too many OTP requests. Please wait 15 minutes and try again.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Max 10 verify attempts per IP per 15 minutes
const verifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: {
    success: false,
    message: "Too many verify attempts. Please wait and try again.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// ── Public Routes (no auth needed) ───────────────────────────────────────────

// POST /api/user/send-otp
router.post("/send-otp", otpLimiter, sendOtp);

// POST /api/user/verify-otp
router.post("/verify-otp", verifyLimiter, verifyOtp);

// POST /api/user/login
router.post("/login" , loginWithEmail);

// ── Protected Routes (JWT cookie required) ────────────────────────────────────

// // GET  /api/user/profile
// router.get("/profile", authMiddleware, getProfile);

// // PATCH /api/user/profile
// router.patch("/profile", authMiddleware, updateProfile);

// GET  /api/user/me  (alias — Flutter ApiService uses this)
// router.get("/me", authMiddleware, getMe);

// GET /api/user/logout
router.get("/logout", authMiddleware, logout);

export default router;
