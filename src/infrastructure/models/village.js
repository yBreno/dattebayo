const { Schema, model } = require('mongoose');
const { externalIdField } = require('./externalId');

const villageSchema = new Schema({
  name: { type: String, required: true, trim: true },
  country: String,
  leader: String,
  externalId: externalIdField,
}, { collection: 'villages', timestamps: true, versionKey: false });

module.exports = model('Village', villageSchema);
