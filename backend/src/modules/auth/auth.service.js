const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { prisma } = require("../../config/db");
const { env } = require("../../config/env");
const { AppError } = require("../../utils/AppError");

const SALT_ROUNDS = 10;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const PUBLIC_USER_SELECT = {
  id: true,
  role_id: true,
  first_name: true,
  last_name: true,
  email: true,
  phone: true,
  status: true,
  last_login_at: true,
  created_at: true,
  role: {
    select: { name: true },
  },
};

function formatPublicUser(record) {
  const { role, ...user } = record;
  return {
    ...user,
    role_name: role?.name ?? null,
  };
}

function signToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role_id: user.role_id,
      role: user.role_name || null,
    },
    env.jwt.secret,
    { expiresIn: env.jwt.expiresIn }
  );
}

async function register(input) {
  const { first_name, last_name, email, password, role_id, phone } = input ?? {};

  if (typeof first_name !== "string" || !first_name.trim()) {
    throw new AppError(400, "El campo 'first_name' es obligatorio.");
  }
  if (typeof last_name !== "string" || !last_name.trim()) {
    throw new AppError(400, "El campo 'last_name' es obligatorio.");
  }
  if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
    throw new AppError(400, "El campo 'email' debe ser un correo válido.");
  }
  if (typeof password !== "string" || password.length < 6) {
    throw new AppError(400, "La contraseña debe tener al menos 6 caracteres.");
  }

  const parsedRoleId = Number(role_id);
  if (!Number.isInteger(parsedRoleId) || parsedRoleId <= 0) {
    throw new AppError(400, "El campo 'role_id' debe ser un entero positivo.");
  }

  const normalizedEmail = email.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const created = await prisma.user.create({
    data: {
      role_id: parsedRoleId,
      first_name: first_name.trim(),
      last_name: last_name.trim(),
      email: normalizedEmail,
      password: passwordHash,
      phone: phone ?? null,
    },
    select: PUBLIC_USER_SELECT,
  });

  const user = formatPublicUser(created);
  const token = signToken(user);

  return { user, token };
}

async function login(input) {
  const { email, password } = input ?? {};

  if (typeof email !== "string" || !email.trim() || typeof password !== "string" || !password) {
    throw new AppError(400, "Los campos 'email' y 'password' son obligatorios.");
  }

  const normalizedEmail = email.trim().toLowerCase();

  const foundUser = await prisma.user.findFirst({
    where: {
      email: {
        equals: normalizedEmail,
        mode: "insensitive",
      },
    },
    include: {
      role: {
        select: { name: true },
      },
    },
  });

  if (!foundUser) {
    throw new AppError(401, "Credenciales inválidas.");
  }

  if (foundUser.status !== "active") {
    throw new AppError(403, "La cuenta de usuario no está activa.");
  }

  const isPasswordValid = await bcrypt.compare(password, foundUser.password);
  if (!isPasswordValid) {
    throw new AppError(401, "Credenciales inválidas.");
  }

  const updated = await prisma.user.update({
    where: { id: foundUser.id },
    data: { last_login_at: new Date() },
    select: PUBLIC_USER_SELECT,
  });

  const safeUser = formatPublicUser(updated);
  const token = signToken(safeUser);

  return { user: safeUser, token };
}

async function getProfile(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: PUBLIC_USER_SELECT,
  });

  if (!user) {
    throw new AppError(404, "Usuario no encontrado.");
  }

  return formatPublicUser(user);
}

module.exports = {
  register,
  login,
  getProfile,
};
