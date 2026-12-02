const { PrismaClient } = require("@prisma/client");
const { env } = require("./env");

const datasourceUrl =
  env.databaseUrl ||
  `postgresql://${encodeURIComponent(env.db.user)}:${encodeURIComponent(env.db.password)}@${env.db.host}:${env.db.port}/${env.db.database}`;

/**
 * Shared PrismaClient instance.
 */
const prisma = new PrismaClient({
  datasources: {
    db: { url: datasourceUrl },
  },
});

/**
 * Verifies database connectivity by running a lightweight query.
 */
async function checkDatabaseConnection() {
  const result = await prisma.$queryRaw`SELECT 1 AS ok`;
  return Number(result[0]?.ok) === 1;
}

module.exports = { prisma, checkDatabaseConnection };
