const { prisma } = require("../../config/db");
const { AppError } = require("../../utils/AppError");
const { pickDefinedFields } = require("../../utils/sql");

const ROLE_SELECT = {
  id: true,
  name: true,
  description: true,
};

const UPDATABLE_FIELDS = ["name", "description"];

async function listRoles() {
  return prisma.role.findMany({
    select: ROLE_SELECT,
    orderBy: { id: "asc" },
  });
}

async function getRoleById(id) {
  const role = await prisma.role.findUnique({
    where: { id },
    select: ROLE_SELECT,
  });
  if (!role) {
    throw new AppError(404, `Rol con id ${id} no encontrado.`);
  }
  return role;
}

async function createRole(input) {
  if (typeof input?.name !== "string" || !input.name.trim()) {
    throw new AppError(400, "El campo 'name' es obligatorio.");
  }

  return prisma.role.create({
    data: {
      name: input.name.trim(),
      description: input.description ?? null,
    },
    select: ROLE_SELECT,
  });
}

async function updateRole(id, input) {
  if (
    input?.name !== undefined &&
    (typeof input.name !== "string" || !input.name.trim())
  ) {
    throw new AppError(400, "El campo 'name' no puede estar vacío.");
  }

  const sanitized = {
    ...input,
    name: input?.name !== undefined ? input.name.trim() : undefined,
  };

  const data = pickDefinedFields(sanitized, UPDATABLE_FIELDS);
  if (!data) {
    throw new AppError(400, "Debes enviar al menos un campo para actualizar.");
  }

  try {
    return await prisma.role.update({
      where: { id },
      data,
      select: ROLE_SELECT,
    });
  } catch (err) {
    if (err?.code === "P2025") {
      throw new AppError(404, `Rol con id ${id} no encontrado.`);
    }
    throw err;
  }
}

async function deleteRole(id) {
  try {
    return await prisma.role.delete({
      where: { id },
      select: ROLE_SELECT,
    });
  } catch (err) {
    if (err?.code === "P2025") {
      throw new AppError(404, `Rol con id ${id} no encontrado.`);
    }
    throw err;
  }
}

module.exports = {
  listRoles,
  getRoleById,
  createRole,
  updateRole,
  deleteRole,
};
