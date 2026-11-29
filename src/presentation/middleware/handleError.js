const AppError = require('../../application/errors/appError');

const statusByCode = {
  INVALID_DATA: 400,
  INVALID_RELATIONSHIP: 400,
  NOT_FOUND: 404,
  LINK_CONFLICT: 409,
  DUPLICATE_EXTERNAL_ID: 409,
  IMPORT_IN_PROGRESS: 409,
  EXTERNAL_FAILURE: 502,
  EXTERNAL_TIMEOUT: 504,
};

function handleError(error, request, response, next) {
  if (response.headersSent) return next(error);

  if (error instanceof AppError && Object.hasOwn(statusByCode, error.code)) {
    return response.status(statusByCode[error.code]).json({ message: error.message });
  }
  if (error.type === 'entity.parse.failed') {
    return response.status(400).json({ message: 'O corpo da requisição contém JSON inválido.' });
  }
  if ((error instanceof URIError && error.status === 400) ||
      (error.expose === true && error.status >= 400 && error.status < 500)) {
    return response.status(400).json({ message: 'A requisição contém dados inválidos.' });
  }

  return response.status(500).json({ message: 'Ocorreu um erro interno.' });
}

module.exports = handleError;
