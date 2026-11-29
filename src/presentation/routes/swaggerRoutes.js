const { Router } = require('express');
const swaggerUi = require('swagger-ui-express');
const specification = require('../../../docs/openapi.json');

const router = Router();
const render = swaggerUi.setup(null, {
  customSiteTitle: 'Tô Certo! (Dattebayo) | API',
  swaggerOptions: {
    url: './openapi.json',
    validatorUrl: null,
    docExpansion: 'none',
    supportedSubmitMethods: ['get', 'post', 'put', 'delete'],
  },
  customCss: `
    html { background: #faf9f7; }
    .swagger-ui .topbar { display: none; }
    .swagger-ui .info {
      background: #171717;
      border-top: 5px solid #f97316;
      border-radius: 8px;
      padding: 24px;
      margin: 32px 0;
    }
    .swagger-ui .info .title,
    .swagger-ui .info .description p { color: #fff; }
    .swagger-ui .info .title small { background: #4b4b4b; }
    .swagger-ui .info .title small.version-stamp {
      background: #9a3412;
    }
    .swagger-ui .opblock-tag { border-bottom-color: #f97316; }
    .swagger-ui .responses-wrapper > .opblock-section-header,
    .swagger-ui .responses-wrapper > .responses-inner > h4,
    .swagger-ui .responses-wrapper > .responses-inner > .responses-table:not(.live-responses-table) {
      display: none;
    }
  `,
});

router.get('/openapi.json', (request, response) => response.json(specification));
router.get('/', (request, response, next) => {
  if (!request.originalUrl.split('?')[0].endsWith('/')) {
    return response.redirect(308, `${request.baseUrl}/`);
  }
  return render(request, response, next);
});
router.use(swaggerUi.serve);

module.exports = router;
