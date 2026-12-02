const app = require("./app");
const { checkDatabaseConnection, prisma } = require("./config/db");
const { env } = require("./config/env");

async function start() {
  try {
    await checkDatabaseConnection();
    console.log("PostgreSQL conectado correctamente con Prisma.");
  } catch (error) {
    console.warn(
      "Aviso: No se pudo conectar a PostgreSQL al iniciar. Verifica que Docker/PostgreSQL esté corriendo.",
      error instanceof Error ? error.message : error
    );
  }

  const server = app.listen(env.port, () => {
    console.log(`Servidor backend escuchando en http://localhost:${env.port}`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

start();
