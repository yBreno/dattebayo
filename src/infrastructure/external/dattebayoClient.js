const AppError = require('../../application/errors/appError');

const defaultBaseUrl = 'https://dattebayo-api.onrender.com';
const timeoutMs = 10_000;
const searchLimit = 10;
const importPageSize = 100;

function isCharacter(character) {
  return Number.isSafeInteger(character?.id) && character.id >= 0 &&
    typeof character.name === 'string' && character.name.trim() !== '';
}

function invalidResponse() {
  return new AppError('EXTERNAL_FAILURE', 'A Dattebayo API retornou uma resposta inválida.');
}

function createDattebayoClient(baseUrl = defaultBaseUrl) {
  async function getJson(path, params, allowNotFound = false) {
    const signal = AbortSignal.timeout(timeoutMs);

    try {
      const url = new URL(baseUrl);
      url.pathname = `${url.pathname.replace(/\/+$/, '')}/${path}`;
      url.search = new URLSearchParams(params).toString();
      const response = await fetch(url, { method: 'GET', signal });

      if (!response.ok) {
        await response.body?.cancel();
        if (allowNotFound && response.status === 404) return null;
        throw new AppError('EXTERNAL_FAILURE', 'A Dattebayo API não pôde atender à solicitação.');
      }

      return { data: await response.json() };
    } catch (error) {
      if (signal.aborted) {
        throw new AppError('EXTERNAL_TIMEOUT', 'A Dattebayo API demorou demais para responder.', { cause: error });
      }
      if (error instanceof AppError) throw error;
      throw new AppError('EXTERNAL_FAILURE', 'Não foi possível obter uma resposta válida da Dattebayo API.', { cause: error });
    }
  }

  async function searchCharacters(name) {
    const { data } = await getJson('characters', { name, limit: searchLimit });
    if (!Array.isArray(data?.characters) || !data.characters.every(isCharacter)) {
      throw invalidResponse();
    }
    return data.characters.slice(0, searchLimit);
  }

  async function findCharacterById(externalId) {
    const result = await getJson(`characters/${externalId}`, undefined, true);
    if (result === null) return null;
    const { data } = result;
    if (!isCharacter(data) || data.id !== externalId) throw invalidResponse();
    return data;
  }

  async function* listPages(collection) {
    let total;
    let pageSize;
    let received = 0;
    const seenIds = new Set();

    for (let page = 1; ; page++) {
      const { data } = await getJson(collection, { page, limit: importPageSize });
      const records = data?.[collection];
      total ??= data?.total;
      pageSize ??= data?.pageSize;
      if (!Number.isSafeInteger(total) || total < 0 ||
          !Number.isSafeInteger(pageSize) || pageSize < 1 || pageSize > importPageSize ||
          data?.currentPage !== page || data.total !== total || data.pageSize !== pageSize ||
          !Array.isArray(records) || records.length !== Math.min(pageSize, total - received)) {
        throw new AppError('EXTERNAL_FAILURE', 'A Dattebayo API retornou uma paginação incompleta ou inválida.');
      }

      for (const record of records) {
        if (!Number.isSafeInteger(record?.id) || record.id < 0) continue;
        if (seenIds.has(record.id)) {
          throw new AppError('EXTERNAL_FAILURE', 'A Dattebayo API repetiu um ID durante a paginação.');
        }
        seenIds.add(record.id);
      }

      received += records.length;
      yield records;
      if (received === total) return;
    }
  }

  return { searchCharacters, findCharacterById, listPages };
}

module.exports = createDattebayoClient;
