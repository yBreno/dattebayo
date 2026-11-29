const { once } = require('node:events');
const express = require('express');
const {
  connectDatabase,
  disconnectDatabase,
  isDatabaseAvailable,
} = require('./src/infrastructure/database/mongodb');
const createStatusRoutes = require('./src/presentation/routes/status');
const villageRepository = require('./src/infrastructure/repositories/villageRepository');
const clanRepository = require('./src/infrastructure/repositories/clanRepository');
const ninjaRepository = require('./src/infrastructure/repositories/ninjaRepository');
const createVillageService = require('./src/application/services/villageService');
const createClanService = require('./src/application/services/clanService');
const createNinjaService = require('./src/application/services/ninjaService');
const createVillageController = require('./src/presentation/controllers/villageController');
const createClanController = require('./src/presentation/controllers/clanController');
const createNinjaController = require('./src/presentation/controllers/ninjaController');
const createVillageRoutes = require('./src/presentation/routes/villageRoutes');
const createClanRoutes = require('./src/presentation/routes/clanRoutes');
const createNinjaRoutes = require('./src/presentation/routes/ninjaRoutes');
const createDattebayoClient = require('./src/infrastructure/external/dattebayoClient');
const createCharacterImportService = require('./src/application/services/characterImportService');
const createCharacterImportController = require('./src/presentation/controllers/characterImportController');
const createBulkImportService = require('./src/application/services/bulkImportService');
const createBulkImportController = require('./src/presentation/controllers/bulkImportController');
const createExternalRoutes = require('./src/presentation/routes/externalRoutes');
const swaggerRoutes = require('./src/presentation/routes/swaggerRoutes');
const handleError = require('./src/presentation/middleware/handleError');

async function start() {
  const port = Number(process.env.PORT ?? 3000);
  const mongoUri = process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/dattebayo_db';

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    console.error('PORT deve ser um número inteiro entre 1 e 65535.');
    process.exitCode = 1;
    return;
  }

  try {
    await connectDatabase(mongoUri);
  } catch {
    console.error('Falha ao conectar ao MongoDB. Confira se o banco está em execução e se MONGODB_URI está correta.');
    process.exitCode = 1;
    return;
  }

  console.log('Conexão com o MongoDB estabelecida.');

  const villageService = createVillageService({ villageRepository, clanRepository, ninjaRepository });
  const clanService = createClanService({ clanRepository, villageRepository, ninjaRepository });
  const ninjaService = createNinjaService({ ninjaRepository, villageRepository, clanRepository });
  const dattebayoClient = createDattebayoClient(process.env.DATTEBAYO_API_URL);
  const characterImportService = createCharacterImportService({ dattebayoClient, ninjaService });
  const bulkImportService = createBulkImportService({
    dattebayoClient, villageService, clanService, ninjaService,
    villageRepository, clanRepository, ninjaRepository,
  });

  const app = express();
  app.use(express.json());
  app.use(createStatusRoutes(isDatabaseAvailable));
  app.use('/api/villages', createVillageRoutes(createVillageController(villageService)));
  app.use('/api/clans', createClanRoutes(createClanController(clanService)));
  app.use('/api/ninjas', createNinjaRoutes(createNinjaController(ninjaService)));
  app.use('/api/external', createExternalRoutes(
    createCharacterImportController(characterImportService), createBulkImportController(bulkImportService),
  ));
  app.use('/docs', swaggerRoutes);
  app.use((request, response) => response.status(404).json({ message: 'Rota não encontrada.' }));
  app.use(handleError);

  const server = app.listen(port, '127.0.0.1');
  try {
    await once(server, 'listening');
    console.log(`Servidor disponível em http://localhost:${port}`);
  } catch (error) {
    console.error(`Falha ao iniciar o servidor HTTP na porta ${port} (${error.code ?? error.name}).`);
    process.exitCode = 1;
    await disconnectDatabase();
  }
}

start();
