const Clan = require('../models/clan');
const { isExternalId } = require('../models/externalId');
const buildUpdate = require('./buildUpdate');
const persistenceWrite = require('./persistenceWrite');

async function create({ name, ability, villageId, externalId }) {
  await Clan.init();
  const clan = await persistenceWrite(() => Clan.create({ name, ability, villageId, externalId }));
  return clan.toObject();
}

async function findAll() {
  return Clan.find().lean().exec();
}

async function findById(id) {
  return Clan.findById(id).lean().exec();
}

async function updateById(id, { name, ability, villageId, externalId }) {
  await Clan.init();
  const update = buildUpdate({ name, ability, villageId, externalId });
  return persistenceWrite(() => Clan.findByIdAndUpdate(id, update, {
    returnDocument: 'after',
    runValidators: true,
  }).lean().exec());
}

async function deleteById(id) {
  return Clan.findByIdAndDelete(id).lean().exec();
}

async function findByExternalId(externalId) {
  if (!isExternalId(externalId)) return null;
  return Clan.findOne({ externalId }).lean().exec();
}

async function existsByVillageId(villageId) {
  if (villageId == null) return false;
  return Boolean(await Clan.exists({ villageId }).exec());
}

module.exports = {
  create, findAll, findById, updateById, deleteById, findByExternalId, existsByVillageId,
};
