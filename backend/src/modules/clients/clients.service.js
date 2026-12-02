const { prisma } = require("../../config/db");
const { AppError } = require("../../utils/AppError");
const { pickDefinedFields } = require("../../utils/sql");

const UPDATABLE_FIELDS = [
  "first_name",
  "last_name",
  "phone",
  "email",
  "address",
  "client_type",
  "notes",
];

const VALID_CLIENT_TYPES = ["new", "recurring"];

function validateClientType(clientType) {
  if (clientType !== undefined && !VALID_CLIENT_TYPES.includes(clientType)) {
    throw new AppError(
      400,
      "El campo 'client_type' debe ser 'new' o 'recurring'."
    );
  }
}

async function listClients() {
  return prisma.client.findMany({
    orderBy: { id: "asc" },
  });
}

async function getClientById(id) {
  const client = await prisma.client.findUnique({
    where: { id },
  });
  if (!client) {
    throw new AppError(404, `Cliente con id ${id} no encontrado.`);
  }
  return client;
}

async function createClient(input) {
  if (
    typeof input?.first_name !== "string" ||
    !input.first_name.trim() ||
    typeof input?.last_name !== "string" ||
    !input.last_name.trim()
  ) {
    throw new AppError(
      400,
      "Los campos 'first_name' y 'last_name' son obligatorios."
    );
  }
  validateClientType(input.client_type);

  return prisma.client.create({
    data: {
      first_name: input.first_name.trim(),
      last_name: input.last_name.trim(),
      phone: input.phone ?? null,
      email: input.email ?? null,
      address: input.address ?? null,
      client_type: input.client_type ?? "new",
      notes: input.notes ?? null,
    },
  });
}

async function updateClient(id, input) {
  if (
    input?.first_name !== undefined &&
    (typeof input.first_name !== "string" || !input.first_name.trim())
  ) {
    throw new AppError(400, "El campo 'first_name' no puede estar vacío.");
  }
  if (
    input?.last_name !== undefined &&
    (typeof input.last_name !== "string" || !input.last_name.trim())
  ) {
    throw new AppError(400, "El campo 'last_name' no puede estar vacío.");
  }
  validateClientType(input?.client_type);

  const sanitized = {
    ...input,
    first_name:
      input?.first_name !== undefined ? input.first_name.trim() : undefined,
    last_name:
      input?.last_name !== undefined ? input.last_name.trim() : undefined,
  };

  const data = pickDefinedFields(sanitized, UPDATABLE_FIELDS);
  if (!data) {
    throw new AppError(400, "Debes enviar al menos un campo para actualizar.");
  }

  try {
    return await prisma.client.update({
      where: { id },
      data,
    });
  } catch (err) {
    if (err?.code === "P2025") {
      throw new AppError(404, `Cliente con id ${id} no encontrado.`);
    }
    throw err;
  }
}

async function deleteClient(id) {
  try {
    return await prisma.client.delete({
      where: { id },
    });
  } catch (err) {
    if (err?.code === "P2025") {
      throw new AppError(404, `Cliente con id ${id} no encontrado.`);
    }
    throw err;
  }
}

module.exports = {
  listClients,
  getClientById,
  createClient,
  updateClient,
  deleteClient,
};
