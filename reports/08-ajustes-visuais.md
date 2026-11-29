# Ajuste visual do Swagger UI

O CSS personalizado em `swaggerRoutes.js` oculta a tabela e os títulos das respostas documentadas. A inspeção do Swagger UI 5.36.0 confirmou que a tabela da execução usa ambas as classes, `responses-table` e `live-responses-table`. O seletor exclui explicitamente a segunda classe. As definições de resposta permanecem no OpenAPI.

No Chrome headless, as 20 tabelas documentadas ficaram ocultas e os controles de entrada e **Try it out** permaneceram disponíveis. A execução de `GET /` devolveu HTTP 200. A execução de `GET /health`, com indisponibilidade do banco simulada no ambiente isolado, devolveu HTTP 503. Nas duas respostas, o status, o corpo, os cabeçalhos e os botões de copiar e baixar ficaram visíveis.
