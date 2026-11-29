const rankPeriods = ['Gaiden', 'Blank Period', 'Part II', 'Part I'];

function cleanText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function namesFrom(value) {
  return (Array.isArray(value) ? value : [value]).map(cleanText).filter(Boolean);
}

function toNinjaData(character) {
  const data = { externalId: character.id, name: cleanText(character.name) };
  for (const period of rankPeriods) {
    const rank = cleanText(character.rank?.ninjaRank?.[period]);
    if (rank) {
      data.rank = rank;
      break;
    }
  }
  return data;
}

module.exports = { cleanText, namesFrom, toNinjaData };
