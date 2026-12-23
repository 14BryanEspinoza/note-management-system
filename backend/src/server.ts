import app from "./app";
import { env } from "./config/env";
import initDatabase from "./config/initDatabase";
import sequelize from "./config/database";
import {
  removeExpiredSessions,
  startSessionCleanup,
} from "./services/sessionService";
import { getErrorMessage } from "./utils/errors";

const SHUTDOWN_TIMEOUT_MS = 10_000;

const startServer = async (): Promise<void> => {
  await initDatabase();
  await sequelize.authenticate();
  await removeExpiredSessions();
  const stopSessionCleanup = startSessionCleanup();

  const server = app.listen(env.port, () => {
    console.log(`✅ Servidor corriendo en puerto ${env.port}`);
  });

  let shuttingDown = false;

  const shutdown = (signal: string): void => {
    if (shuttingDown) return;
    shuttingDown = true;
    stopSessionCleanup();
    console.log(`🛑 Señal ${signal} recibida; cerrando servidor...`);

    const forceExitTimer = setTimeout(() => {
      console.error("❌ Tiempo de cierre agotado; forzando salida");
      process.exit(1);
    }, SHUTDOWN_TIMEOUT_MS);
    forceExitTimer.unref();

    server.close((closeError) => {
      clearTimeout(forceExitTimer);
      void (async () => {
        try {
          if (closeError) {
            console.error(
              "❌ Error al cerrar el servidor:",
              getErrorMessage(closeError),
            );
          }
          await sequelize.close();
          process.exit(closeError ? 1 : 0);
        } catch (error) {
          console.error(
            "❌ Error al cerrar la base de datos:",
            getErrorMessage(error),
          );
          process.exit(1);
        }
      })();
    });
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
};

void startServer().catch((error) => {
  console.error("❌ Error al iniciar el servidor:", getErrorMessage(error));
  process.exit(1);
});
