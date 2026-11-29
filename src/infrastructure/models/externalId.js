const { Error: MongooseError } = require('mongoose');

function isExternalId(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

const externalIdField = {
  type: Number,
  set(value) {
    if (value == null) return undefined;
    if (typeof value !== 'number') {
      throw new MongooseError.CastError('Number', value, 'externalId');
    }
    return value;
  },
  validate: {
    validator: isExternalId,
    message: 'externalId must be a non-negative safe integer.',
  },
  index: {
    unique: true,
    partialFilterExpression: { externalId: { $type: 'number' } },
  },
};

module.exports = { externalIdField, isExternalId };
