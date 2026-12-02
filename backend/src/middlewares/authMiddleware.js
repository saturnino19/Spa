const jwt = require("jsonwebtoken");
const { env } = require("../config/env");
const { AppError } = require("../utils/AppError");

/**
 * Verifies the Bearer JWT in the Authorization header and attaches the payload to req.user.
 */
function authenticate(req, _res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new AppError(401, "Token de autenticación requerido.");
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    throw new AppError(401, "Token de autenticación requerido.");
  }

  const payload = jwt.verify(token, env.jwt.secret);
  req.user = payload;
  next();
}

module.exports = { authenticate };
