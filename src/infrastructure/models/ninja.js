const { Schema, model } = require('mongoose');
const { externalIdField } = require('./externalId');

const ninjaSchema = new Schema({
  name: { type: String, required: true, trim: true },
  rank: String,
  villageId: { type: Schema.Types.ObjectId, ref: 'Village' },
  clanId: { type: Schema.Types.ObjectId, ref: 'Clan' },
  externalId: externalIdField,
}, { collection: 'ninjas', timestamps: true, versionKey: false });

module.exports = model('Ninja', ninjaSchema);
