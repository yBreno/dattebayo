const Ninja = require('../models/ninja');
const { isExternalId } = require('../models/externalId');
const buildUpdate = require('./buildUpdate');
const persistenceWrite = require('./persistenceWrite');

async function create({ name, rank, villageId, clanId, externalId }) {
  await Ninja.init();
  const ninja = await persistenceWrite(() => Ninja.create({ name, rank, villageId, clanId, externalId }));
  return ninja.toObject();
}

async function findAll() {
  return Ninja.find().lean().exec();
}

async function findById(id) {
  return Ninja.findById(id).lean().exec();
}

async function updateById(id, { name, rank, villageId, clanId, externalId }) {
  await Ninja.init();
  const update = buildUpdate({ name, rank, villageId, clanId, externalId });
  return persistenceWrite(() => Ninja.findByIdAndUpdate(id, update, {
    returnDocument: 'after',
    runValidators: true,
  }).lean().exec());
}

async function deleteById(id) {
  return Ninja.findByIdAndDelete(id).lean().exec();
}

async function findByExternalId(externalId) {
  if (!isExternalId(externalId)) return null;
  return Ninja.findOne({ externalId }).lean().exec();
}

async function existsByVillageId(villageId) {
  if (villageId == null) return false;
  return Boolean(await Ninja.exists({ villageId }).exec());
}

async function existsByClanId(clanId) {
  if (clanId == null) return false;
  return Boolean(await Ninja.exists({ clanId }).exec());
}

module.exports = {
  create, findAll, findById, updateById, deleteById, findByExternalId,
  existsByVillageId, existsByClanId,
};
