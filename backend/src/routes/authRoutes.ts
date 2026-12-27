import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import * as authController from "../controllers/authController";
import { authMiddleware } from "../middleware/authMiddleware";

const LOGIN_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_RATE_LIMIT_MAX_ATTEMPTS = 10;

const loginLimiter = rateLimit({
  windowMs: LOGIN_RATE_LIMIT_WINDOW_MS,
  limit: LOGIN_RATE_LIMIT_MAX_ATTEMPTS,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      error:
        "Demasiados intentos de inicio de sesión. Intente nuevamente más tarde.",
    });
  },
});

const router = Router();

router.post("/login", loginLimiter, authController.login);
router.post("/logout", authMiddleware, authController.logout);
router.get("/sesion", authMiddleware, authController.getSession);

export default router;
