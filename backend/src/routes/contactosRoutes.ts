import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import * as contactosController from "../controllers/contactosController";
import { authMiddleware } from "../middleware/authMiddleware";

const CONTACT_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const CONTACT_RATE_LIMIT_MAX_REQUESTS = 20;

const createContactLimiter = rateLimit({
  windowMs: CONTACT_RATE_LIMIT_WINDOW_MS,
  limit: CONTACT_RATE_LIMIT_MAX_REQUESTS,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      error: "Demasiados mensajes enviados. Intente nuevamente más tarde.",
    });
  },
});

const router = Router();

router.post("/", createContactLimiter, contactosController.create);
router.get("/", authMiddleware, contactosController.getAll);
router.delete("/:id", authMiddleware, contactosController.remove);

export default router;
