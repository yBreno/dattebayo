const { Router } = require('express');

function createStatusRoutes(isDatabaseAvailable) {
  const router = Router();

  router.get('/', (request, response) => {
    response.json({ name: 'Tô Certo (Dattebayo)' });
  });

  router.get('/health', async (request, response) => {
    const databaseAvailable = await isDatabaseAvailable();

    response.set('Cache-Control', 'no-store');
    response.status(databaseAvailable ? 200 : 503).json({
      status: databaseAvailable ? 'ok' : 'unavailable',
      database: databaseAvailable ? 'connected' : 'disconnected',
    });
  });

  return router;
}

module.exports = createStatusRoutes;
