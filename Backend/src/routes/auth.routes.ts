import express from "express";
import { register, login, getMe } from "../controllers/auth.controller.js";
import {
  loginValidation,
  signupValidation,
} from "../middleware/authValidation.middleware.js";
import authMiddleware from "../middleware/auth.middleware.js";
import { authLimiter } from "../middleware/rateLimit.middleware.js";

const router = express.Router();

//Register
router.post("/register", signupValidation, authLimiter, register);
//login
router.post("/login", loginValidation, authLimiter, login);
//me
router.get("/me", authMiddleware, getMe);

export default router;
