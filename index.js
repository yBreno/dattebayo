const { once } = require('node:events');
const express = require('express');
const {
  connectDatabase,
  disconnectDatabase,
  isDatabaseAvailable,
} = require('./src/infrastructure/database/mongodb');
const createStatusRoutes = require('./src/presentation/routes/status');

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

  const app = express();
  app.use(express.json());
  app.use(createStatusRoutes(isDatabaseAvailable));

  const server = app.listen(port);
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
