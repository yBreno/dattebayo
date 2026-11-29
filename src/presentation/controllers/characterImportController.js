function createCharacterImportController(service) {
  return {
    async searchCharacters(request, response) {
      const characters = await service.searchCharacters(request.query.name);
      response.json(characters);
    },
    async importCharacter(request, response) {
      const param = request.params.externalId;
      const externalId = /^\d+$/.test(param) ? Number(param) : NaN;
      const ninja = await service.importCharacter(externalId, request.body);
      response.status(201).json(ninja);
    },
  };
}

module.exports = createCharacterImportController;
