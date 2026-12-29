import express from "express";
import cors, { type CorsOptions } from "cors";
import helmet from "helmet";
import { env } from "./config/env";
import estudiantesRoutes from "./routes/estudiantesRoutes";
import notasRoutes from "./routes/notasRoutes";
import reportesRoutes from "./routes/reportesRoutes";
import healthRoutes from "./routes/healthRoutes";
import authRoutes from "./routes/authRoutes";
import contactosRoutes from "./routes/contactosRoutes";
import docsRoutes from "./routes/docsRoutes";
import { authMiddleware } from "./middleware/authMiddleware";
import { requestLogger } from "./middleware/requestLogger";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";

const app = express();

app.disable("x-powered-by");
// Deployments run behind one reverse proxy (nginx, Render, Railway or Fly).
app.set("trust proxy", 1);
app.use(requestLogger);
app.use(helmet());

const isOriginAllowed = (origin: string | undefined): boolean => {
  if (!origin) return true;
  if (env.corsOrigins.includes("*")) return true;
  return env.corsOrigins.includes(origin);
};

const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    callback(null, isOriginAllowed(origin));
  },
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  maxAge: 86400,
};
app.use(cors(corsOptions));

app.use(express.json({ limit: "100kb" }));

app.use("/api", docsRoutes);
app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/contactos", contactosRoutes);
app.use("/api/estudiantes", authMiddleware, estudiantesRoutes);
app.use("/api/notas", authMiddleware, notasRoutes);
app.use("/api/reportes", authMiddleware, reportesRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
