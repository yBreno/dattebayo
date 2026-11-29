const { cleanText, namesFrom } = require('./externalCharacter');

function addCandidate(index, key, id) {
  if (!index.has(key)) index.set(key, new Set());
  index.get(key).add(id);
}

function isExternalId(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function indexRelations({ records, localIds, complete }) {
  const byMember = new Map();
  const byName = new Map();
  for (const record of records) {
    // Conserva evidências mesmo quando o cadastro local daquele candidato falha.
    if (isExternalId(record?.id)) {
      const name = cleanText(record.name).toLowerCase();
      if (name) addCandidate(byName, name, record.id);
      if (Array.isArray(record.characters)) {
        for (const member of record.characters.filter(isExternalId)) {
          addCandidate(byMember, member, record.id);
        }
      }
    }
  }
  return { byMember, byName, localIds, complete };
}

function characterLink(index, characterId, names) {
  if (!index.complete) return undefined;
  const candidates = new Set(index.byMember.get(characterId));
  for (const name of namesFrom(names)) {
    for (const id of index.byName.get(name.toLowerCase()) ?? []) candidates.add(id);
  }
  if (candidates.size === 1) return index.localIds.get(candidates.values().next().value);
}

function clanVillage(index, clan) {
  const members = clan.characters;
  if (!index.complete || !Array.isArray(members) || members.length === 0) return undefined;

  const villageIds = new Set();
  for (const member of members) {
    if (!isExternalId(member)) return undefined;
    const villageId = characterLink(index, member);
    if (villageId === undefined) return undefined;
    villageIds.add(villageId);
    if (villageIds.size > 1) return undefined;
  }
  return villageIds.values().next().value;
}

module.exports = { isExternalId, indexRelations, characterLink, clanVillage };
