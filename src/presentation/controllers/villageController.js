function createVillageController(service) {
  return {
    async create(request, response) {
      const village = await service.create(request.body);
      response.status(201).json(village);
    },
    async findAll(request, response) {
      const villages = await service.findAll();
      response.json(villages);
    },
    async findById(request, response) {
      const village = await service.findById(request.params.id);
      response.json(village);
    },
    async updateById(request, response) {
      const village = await service.updateById(request.params.id, request.body);
      response.json(village);
    },
    async deleteById(request, response) {
      await service.deleteById(request.params.id);
      response.status(204).end();
    },
  };
}

module.exports = createVillageController;
