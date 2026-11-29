const { Router } = require('express');

function createVillageRoutes(controller) {
  const router = Router();
  router.get('/', controller.findAll);
  router.get('/:id', controller.findById);
  router.post('/', controller.create);
  router.put('/:id', controller.updateById);
  router.delete('/:id', controller.deleteById);
  return router;
}

module.exports = createVillageRoutes;
