function buildUpdate({ externalId, ...fields }) {
  if (externalId === null) {
    return { $set: fields, $unset: { externalId: 1 } };
  }
  return { $set: { ...fields, externalId } };
}

module.exports = buildUpdate;
