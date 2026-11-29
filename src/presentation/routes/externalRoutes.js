const { Router } = require('express');

function createExternalRoutes(controller, bulkImportController) {
  const router = Router();
  router.get('/characters', controller.searchCharacters);
  router.post('/characters/:externalId/import', controller.importCharacter);
  router.post('/import-all', bulkImportController);
  return router;
}

module.exports = createExternalRoutes;
