function createNinjaController(service) {
  return {
    async create(request, response) {
      const ninja = await service.create(request.body);
      response.status(201).json(ninja);
    },
    async findAll(request, response) {
      const ninjas = await service.findAll();
      response.json(ninjas);
    },
    async findById(request, response) {
      const ninja = await service.findById(request.params.id);
      response.json(ninja);
    },
    async updateById(request, response) {
      const ninja = await service.updateById(request.params.id, request.body);
      response.json(ninja);
    },
    async deleteById(request, response) {
      await service.deleteById(request.params.id);
      response.status(204).end();
    },
  };
}

module.exports = createNinjaController;
