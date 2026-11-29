const { Router } = require('express');

function createNinjaRoutes(controller) {
  const router = Router();
  router.get('/', controller.findAll);
  router.get('/:id', controller.findById);
  router.post('/', controller.create);
  router.put('/:id', controller.updateById);
  router.delete('/:id', controller.deleteById);
  return router;
}

module.exports = createNinjaRoutes;
