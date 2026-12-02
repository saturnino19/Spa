const { AppError } = require("./AppError");


function parsePositiveInt(raw, label = "id") {
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new AppError(400, `El parámetro '${label}' debe ser un entero positivo.`);
  }
  return parsed;
}


function pickDefinedFields(payload, allowedFields) {
  const data = {};

  for (const field of allowedFields) {
    if (payload[field] !== undefined) {
      data[field] = payload[field];
    }
  }

  return Object.keys(data).length > 0 ? data : null;
}

module.exports = { parsePositiveInt, pickDefinedFields };
