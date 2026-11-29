const { Schema, model } = require('mongoose');
const { externalIdField } = require('./externalId');

const clanSchema = new Schema({
  name: { type: String, required: true, trim: true },
  ability: String,
  villageId: { type: Schema.Types.ObjectId, ref: 'Village' },
  externalId: externalIdField,
}, { collection: 'clans', timestamps: true, versionKey: false });

module.exports = model('Clan', clanSchema);
