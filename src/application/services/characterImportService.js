const AppError = require('../errors/appError');

const rankPeriods = ['Gaiden', 'Blank Period', 'Part II', 'Part I'];

function cleanText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function namesFrom(value) {
  return (Array.isArray(value) ? value : [value]).map(cleanText).filter(Boolean);
}

function selectRank(character) {
  const ranks = character.rank?.ninjaRank;
  for (const period of rankPeriods) {
    const rank = cleanText(ranks?.[period]);
    if (rank) return rank;
  }
}

function toNinjaData(character) {
  const rank = selectRank(character);
  const data = { externalId: character.id, name: character.name.trim() };
  if (rank) data.rank = rank;
  return data;
}

function summarizeCharacter(character) {
  const summary = toNinjaData(character);
  const clanValue = character.personal?.clan;
  const clan = Array.isArray(clanValue) ? namesFrom(clanValue) : cleanText(clanValue);
  const affiliations = namesFrom(character.personal?.affiliation);

  if (clan.length > 0) summary.clan = clan;
  if (affiliations.length > 0) summary.affiliations = affiliations;
  return summary;
}

function createCharacterImportService({ dattebayoClient, ninjaService }) {
  async function searchCharacters(name) {
    if (typeof name !== 'string' || name.trim() === '') {
      throw new AppError('INVALID_DATA', 'Informe um nome de personagem para pesquisar.');
    }
    const characters = await dattebayoClient.searchCharacters(name.trim());
    return characters.map(summarizeCharacter);
  }

  async function importCharacter(externalId, data = {}) {
    if (!Number.isSafeInteger(externalId) || externalId < 0) {
      throw new AppError('INVALID_DATA', 'O identificador externo deve ser um inteiro não negativo válido.');
    }
    if (!data || typeof data !== 'object' || Object.getPrototypeOf(data) !== Object.prototype ||
        Object.keys(data).some(field => field !== 'villageId' && field !== 'clanId')) {
      throw new AppError('INVALID_DATA', 'O corpo deve ser um objeto JSON com apenas villageId e clanId opcionais.');
    }

    const character = await dattebayoClient.findCharacterById(externalId);
    if (character === null) throw new AppError('NOT_FOUND', 'Personagem externo não encontrado.');

    return ninjaService.create({ ...toNinjaData(character), ...data });
  }

  return { searchCharacters, importCharacter };
}

module.exports = createCharacterImportService;
