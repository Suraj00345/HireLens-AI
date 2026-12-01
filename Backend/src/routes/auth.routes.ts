import express from "express";
import { register, login, getMe } from "../controllers/auth.controller";
import authMiddleware from "../middleware/auth.middleware";
import {
  loginValidation,
  signupValidation,
} from "../middleware/authValidation.middleware";

const router = express.Router();

router.post("/register", signupValidation, register);
router.post("/login", loginValidation, login);
router.get("/me", authMiddleware, getMe);

export default router;
