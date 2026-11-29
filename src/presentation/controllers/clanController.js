function createClanController(service) {
  return {
    async create(request, response) {
      const clan = await service.create(request.body);
      response.status(201).json(clan);
    },
    async findAll(request, response) {
      const clans = await service.findAll();
      response.json(clans);
    },
    async findById(request, response) {
      const clan = await service.findById(request.params.id);
      response.json(clan);
    },
    async updateById(request, response) {
      const clan = await service.updateById(request.params.id, request.body);
      response.json(clan);
    },
    async deleteById(request, response) {
      await service.deleteById(request.params.id);
      response.status(204).end();
    },
  };
}

module.exports = createClanController;
