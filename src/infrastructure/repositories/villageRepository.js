const Village = require('../models/village');
const { isExternalId } = require('../models/externalId');
const buildUpdate = require('./buildUpdate');
const persistenceWrite = require('./persistenceWrite');

async function create({ name, country, leader, externalId }) {
  await Village.init();
  const village = await persistenceWrite(() => Village.create({ name, country, leader, externalId }));
  return village.toObject();
}

async function findAll() {
  return Village.find().lean().exec();
}

async function findById(id) {
  return Village.findById(id).lean().exec();
}

async function updateById(id, { name, country, leader, externalId }) {
  await Village.init();
  const update = buildUpdate({ name, country, leader, externalId });
  return persistenceWrite(() => Village.findByIdAndUpdate(id, update, {
    returnDocument: 'after',
    runValidators: true,
  }).lean().exec());
}

async function deleteById(id) {
  return Village.findByIdAndDelete(id).lean().exec();
}

async function findByExternalId(externalId) {
  if (!isExternalId(externalId)) return null;
  return Village.findOne({ externalId }).lean().exec();
}

module.exports = { create, findAll, findById, updateById, deleteById, findByExternalId };
