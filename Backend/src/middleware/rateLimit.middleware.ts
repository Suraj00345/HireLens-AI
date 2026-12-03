import rateLimit from "express-rate-limit";

//General API rate limiter
export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, //15 munites
  limit: 100,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many request. Please try after 15 minutes.",
  },
});

//Authentication rate limiter
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, //15 munites
  limit: 100,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication attempts. Please try again later.",
  },
});

//AI API rate limiter
export const aiLimiter = rateLimit({
  windowMs: 60 * 1000, //1 munite
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "AI request limit reached. Please try again after a minute.",
  },
});

//Resume upload rate limiter
export const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Upload limit reached. Please try again later.",
  },
});
