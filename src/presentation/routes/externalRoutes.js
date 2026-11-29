const { Router } = require('express');

function createExternalRoutes(controller) {
  const router = Router();
  router.get('/characters', controller.searchCharacters);
  router.post('/characters/:externalId/import', controller.importCharacter);
  return router;
}

module.exports = createExternalRoutes;
