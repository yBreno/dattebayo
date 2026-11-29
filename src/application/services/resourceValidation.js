const AppError = require('../errors/appError');

function validateId(id, field = 'id') {
  if (typeof id !== 'string' || id.length !== 24 || !/^[a-f0-9]+$/i.test(id)) {
    throw new AppError('INVALID_DATA', `O campo ${field} deve ser um ObjectId válido.`);
  }
}

function validateData(data, { textFields, referenceFields = [] }, requireName = false) {
  if (!data || typeof data !== 'object' || Object.getPrototypeOf(data) !== Object.prototype) {
    throw new AppError('INVALID_DATA', 'O corpo deve ser um objeto JSON.');
  }

  const allowedFields = ['name', 'externalId', ...textFields, ...referenceFields];
  if (Object.keys(data).some(field => !allowedFields.includes(field))) {
    throw new AppError('INVALID_DATA', 'O corpo contém um campo não permitido.');
  }

  const fields = { ...data };
  if (requireName || Object.hasOwn(fields, 'name')) {
    if (typeof fields.name !== 'string' || fields.name.trim() === '') {
      throw new AppError('INVALID_DATA', 'O campo name deve ser um texto não vazio.');
    }
    fields.name = fields.name.trim();
  }

  for (const field of textFields) {
    if (Object.hasOwn(fields, field) && typeof fields[field] !== 'string') {
      throw new AppError('INVALID_DATA', `O campo ${field} deve ser um texto.`);
    }
  }

  const { externalId } = fields;
  if (Object.hasOwn(fields, 'externalId') && externalId !== null &&
      (!Number.isSafeInteger(externalId) || externalId < 0)) {
    throw new AppError('INVALID_DATA', 'O campo externalId deve ser um inteiro seguro não negativo ou null.');
  }

  for (const field of referenceFields) {
    if (Object.hasOwn(fields, field) && fields[field] !== null) {
      validateId(fields[field], field);
    }
  }

  return fields;
}

function requireRecord(record, message) {
  if (record === null) throw new AppError('NOT_FOUND', message);
  return record;
}

module.exports = { validateId, validateData, requireRecord };
