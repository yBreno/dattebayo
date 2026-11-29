const AppError = require('../errors/appError');
const { validateId, validateData, requireRecord } = require('./resourceValidation');

const fields = { textFields: ['country', 'leader'] };
const notFound = 'Vila não encontrada.';

function createVillageService({ villageRepository, clanRepository, ninjaRepository }) {
  async function create(data) {
    return villageRepository.create(validateData(data, fields, true));
  }

  async function findAll() {
    return villageRepository.findAll();
  }

  async function findById(id) {
    validateId(id);
    return requireRecord(await villageRepository.findById(id), notFound);
  }

  async function updateById(id, data) {
    validateId(id);
    const update = validateData(data, fields);
    return requireRecord(await villageRepository.updateById(id, update), notFound);
  }

  async function deleteById(id) {
    await findById(id);
    if (await clanRepository.existsByVillageId(id) || await ninjaRepository.existsByVillageId(id)) {
      throw new AppError('LINK_CONFLICT', 'A vila possui clãs ou ninjas vinculados.');
    }
    return requireRecord(await villageRepository.deleteById(id), notFound);
  }

  return { create, findAll, findById, updateById, deleteById };
}

module.exports = createVillageService;
