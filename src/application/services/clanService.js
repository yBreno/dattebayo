const AppError = require('../errors/appError');
const { validateId, validateData, requireRecord } = require('./resourceValidation');

const fields = { textFields: ['ability'], referenceFields: ['villageId'] };
const notFound = 'Clã não encontrado.';

function createClanService({ clanRepository, villageRepository, ninjaRepository }) {
  async function validateVillage(villageId) {
    if (villageId != null && !(await villageRepository.findById(villageId))) {
      throw new AppError('INVALID_RELATIONSHIP', 'A vila informada não existe.');
    }
  }

  async function create(data) {
    const clan = validateData(data, fields, true);
    await validateVillage(clan.villageId);
    return clanRepository.create(clan);
  }

  async function findAll() {
    return clanRepository.findAll();
  }

  async function findById(id) {
    validateId(id);
    return requireRecord(await clanRepository.findById(id), notFound);
  }

  async function updateById(id, data) {
    await findById(id);
    const update = validateData(data, fields);
    await validateVillage(update.villageId);
    return requireRecord(await clanRepository.updateById(id, update), notFound);
  }

  async function deleteById(id) {
    await findById(id);
    if (await ninjaRepository.existsByClanId(id)) {
      throw new AppError('LINK_CONFLICT', 'O clã possui ninjas vinculados.');
    }
    return requireRecord(await clanRepository.deleteById(id), notFound);
  }

  return { create, findAll, findById, updateById, deleteById };
}

module.exports = createClanService;
