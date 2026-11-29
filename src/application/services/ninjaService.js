const AppError = require('../errors/appError');
const { validateId, validateData, requireRecord } = require('./resourceValidation');

const fields = { textFields: ['rank'], referenceFields: ['villageId', 'clanId'] };
const notFound = 'Ninja não encontrado.';

function createNinjaService({ ninjaRepository, villageRepository, clanRepository }) {
  async function validateReferences({ villageId, clanId }) {
    if (villageId != null && !(await villageRepository.findById(villageId))) {
      throw new AppError('INVALID_RELATIONSHIP', 'A vila informada não existe.');
    }
    if (clanId != null && !(await clanRepository.findById(clanId))) {
      throw new AppError('INVALID_RELATIONSHIP', 'O clã informado não existe.');
    }
  }

  async function create(data) {
    const ninja = validateData(data, fields, true);
    await validateReferences(ninja);
    return ninjaRepository.create(ninja);
  }

  async function findAll() {
    return ninjaRepository.findAll();
  }

  async function findById(id) {
    validateId(id);
    return requireRecord(await ninjaRepository.findById(id), notFound);
  }

  async function updateById(id, data) {
    await findById(id);
    const update = validateData(data, fields);
    await validateReferences(update);
    return requireRecord(await ninjaRepository.updateById(id, update), notFound);
  }

  async function deleteById(id) {
    validateId(id);
    return requireRecord(await ninjaRepository.deleteById(id), notFound);
  }

  return { create, findAll, findById, updateById, deleteById };
}

module.exports = createNinjaService;
