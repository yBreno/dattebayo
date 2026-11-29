const AppError = require('../../application/errors/appError');

async function persistenceWrite(operation) {
  try {
    return await operation();
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.externalId === 1) {
      throw new AppError('DUPLICATE_EXTERNAL_ID', 'Este externalId já está em uso.', { cause: error });
    }
    if (error.name === 'ValidationError' || error.name === 'CastError') {
      throw new AppError('INVALID_DATA', 'Os dados informados são inválidos.', { cause: error });
    }
    throw error;
  }
}

module.exports = persistenceWrite;
