const { Prisma } = require("@prisma/client");
const { AppError } = require("../utils/AppError");

const PRISMA_ERROR_MAP = {
  P2002: { status: 409, message: "Ya existe un registro con ese valor único." },
  P2003: { status: 400, message: "Referencia inválida o registro en uso por otra tabla." },
  P2025: { status: 404, message: "Registro no encontrado." },
  P2000: { status: 400, message: "Uno de los campos excede la longitud máxima permitida." },
  P2011: { status: 400, message: "Falta un campo obligatorio." },
};

/**
 * Global Express error-handling middleware translating AppError, JWT, JSON, and Prisma errors.
 */
function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    res.status(400).json({ error: "JSON inválido en el cuerpo de la petición." });
    return;
  }

  if (err?.name === "TokenExpiredError") {
    res.status(401).json({ error: "El token ha expirado. Inicia sesión nuevamente." });
    return;
  }

  if (err?.name === "JsonWebTokenError" || err?.name === "NotBeforeError") {
    res.status(401).json({ error: "Token inválido o no autorizado." });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError && PRISMA_ERROR_MAP[err.code]) {
    const mapped = PRISMA_ERROR_MAP[err.code];
    res.status(mapped.status).json({
      error: mapped.message,
      detail: err.meta,
    });
    return;
  }

  if (err instanceof Prisma.PrismaClientValidationError) {
    res.status(400).json({ error: "Datos o tipos inválidos en la petición." });
    return;
  }

  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Error interno del servidor." });
}

module.exports = { errorHandler };
