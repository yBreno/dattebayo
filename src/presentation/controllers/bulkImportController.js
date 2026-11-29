function createBulkImportController(service) {
  return async function importAll(request, response) {
    const result = await service.importAll();
    if (result.status === 'completed') return response.status(200).json(result);
    if (result.status === 'partial') return response.status(207).json(result);

    const code = result.errors[0].code;
    if (code === 'EXTERNAL_TIMEOUT') return response.status(504).json(result);
    if (code === 'EXTERNAL_FAILURE' || code === 'INVALID_EXTERNAL_RECORD') {
      return response.status(502).json(result);
    }
    return response.status(500).json(result);
  };
}

module.exports = createBulkImportController;
