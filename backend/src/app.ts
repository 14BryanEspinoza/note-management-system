import express from "express";
import cors, { type CorsOptions } from "cors";
import { env } from "./config/env";
import estudiantesRoutes from "./routes/estudiantesRoutes";
import notasRoutes from "./routes/notasRoutes";
import reportesRoutes from "./routes/reportesRoutes";
import healthRoutes from "./routes/healthRoutes";
import { requestLogger } from "./middleware/requestLogger";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";

const app = express();

app.disable("x-powered-by");
app.use(requestLogger);

const corsOptions: CorsOptions = env.corsOrigins.includes("*")
  ? {}
  : { origin: [...env.corsOrigins] };
app.use(cors(corsOptions));

app.use(express.json({ limit: "100kb" }));

app.use("/api/health", healthRoutes);
app.use("/api/estudiantes", estudiantesRoutes);
app.use("/api/notas", notasRoutes);
app.use("/api/reportes", reportesRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
