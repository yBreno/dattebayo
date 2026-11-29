# Fase 03 — Services, Controllers e CRUDs

## 1. Resumo executivo

A API passou a oferecer 15 endpoints CRUD para Vila, Clã e Ninja. Os services aplicam as regras de validação e relacionamento, e os controllers convertem os resultados para HTTP. A execução com MongoDB instalado verificou os 15 endpoints e as duas rotas de estado.

## 2. Objetivo da fase

Disponibilizar as operações REST dos três recursos da V1 e aplicar as regras de negócio a partir dos contratos de persistência aprovados.

## 3. Atividades realizadas

- Implementação de services, controllers, routers e tratamento compartilhado de erros.
- Montagem das dependências no `index.js` e tradução dos erros conhecidos de gravação na infraestrutura.
- Validação por HTTP com `fetch`, Node.js, Express, Mongoose e a instância instalada do MongoDB. Atualização da documentação e criação de exemplos para Postman.

## 4. Arquivos criados e alterados

| Arquivos | Alterações da Fase 03 |
| --- | --- |
| `src/application/services/` | `villageService.js`, `clanService.js`, `ninjaService.js` e `resourceValidation.js`. |
| `src/application/errors/appError.js` | Representação comum para falhas esperadas da aplicação. |
| `src/presentation/controllers/` | Controllers de vila, clã e ninja. |
| `src/presentation/routes/` | Routers de vila, clã e ninja. |
| `src/presentation/middleware/handleError.js` | Mapeamento e padronização das respostas de erro. |
| `src/infrastructure/repositories/` | Tradução de erros de gravação nos três repositories por meio de `persistenceWrite.js`. |
| `index.js` | Composição manual e registro das rotas e do middleware. |
| `README.md`, `docs/ARQUITETURA.md`, `docs/API.md` e `reports/03-api.md` | Estado da entrega, contratos, exemplos e evidências. |

## 5. Services implementados

`VillageService`, `ClanService` e `NinjaService` oferecem `create(data)`, `findAll()`, `findById(id)`, `updateById(id, data)` e `deleteById(id)`. Recebem os repositories na composição. Validam tipos, IDs locais e campos aceitos antes de repassar os dados às operações de persistência. Os resultados são os registros processados ou a lista correspondente. Os erros previstos usam `AppError`, com código de aplicação e mensagem em português.

## 6. Controllers implementados

Os três controllers recebem o corpo e o parâmetro `id` do Express, chamam o service e devolvem HTTP 200 para consultas e atualizações, 201 para cadastro e 204 sem corpo para exclusão. O Express 5 encaminha as rejeições dos handlers assíncronos ao middleware de erros. [Tratamento de erros no Express](https://expressjs.com/guide/error-handling/)

## 7. Endpoints disponíveis

| Recurso | Endpoints implementados e testados |
| --- | --- |
| Vila | `GET /api/villages`, `GET /api/villages/:id`, `POST /api/villages`, `PUT /api/villages/:id`, `DELETE /api/villages/:id`. |
| Clã | `GET /api/clans`, `GET /api/clans/:id`, `POST /api/clans`, `PUT /api/clans/:id`, `DELETE /api/clans/:id`. |
| Ninja | `GET /api/ninjas`, `GET /api/ninjas/:id`, `POST /api/ninjas`, `PUT /api/ninjas/:id`, `DELETE /api/ninjas/:id`. |
| Estado | `GET /` e `GET /health`, da Fase 01, testados novamente. |

As rotas foram exercitadas pelos caminhos reais do `index.js`. [Guia da API](../docs/API.md)

## 8. Regras de negócio

- Os IDs locais precisam ter 24 dígitos hexadecimais. O corpo aceita apenas os atributos editáveis de cada model. `name` é obrigatório no cadastro e recebe `trim`. Os nomes podem se repetir.
- `PUT` faz atualização parcial. Campos omitidos são preservados. Clãs e ninjas aceitam referências opcionais, consultam os registros informados e permitem remover vínculos com `null`. Os repositories existentes já persistem a referência nula. A vila do ninja pode diferir da vila de seu clã.
- O service de vila consulta vínculos de clãs e ninjas. O de clã consulta vínculos de ninjas. Uma exclusão permitida remove somente o registro alvo. As verificações e as gravações são operações separadas e podem se intercalar sob concorrência.
- `externalId` aceita inteiro não negativo, inclusive `0`. No cadastro, omitir o campo ou enviar `null` deixa o identificador ausente. Na atualização, `null` remove o identificador e a omissão preserva o valor. O índice do MongoDB garante a unicidade por coleção.

## 9. Tratamento de erros

As respostas de erro dos endpoints CRUD usam `{"message":"..."}`. Dados inválidos, JSON malformado e referências inexistentes retornam 400. Alvos inexistentes retornam 404. Vínculos que impedem exclusão e duplicidade de `externalId` retornam 409. Falhas inesperadas retornam 500 com mensagem genérica.

Na infraestrutura, `persistenceWrite.js` converte falhas conhecidas de validação ou conversão e a duplicidade de `externalId` em códigos da aplicação. O middleware HTTP mapeia esses códigos e responde com uma mensagem pública. Erros inesperados usam `Ocorreu um erro interno.`.

## 10. Composição arquitetural

O `index.js` conecta repositories, services, controllers e routers por injeção manual após a conexão ao MongoDB. Cada service tem responsabilidades próprias e um contrato explícito. Express pertence à camada Presentation e Mongoose à camada Infrastructure. Essa separação permite a uma futura integração reutilizar o cadastro de ninja por meio do service.

## 11. Validações executadas e resultados

O teste principal executou **187 verificações de resposta HTTP** com Node.js 24.22.3, Express 5.3.0, Mongoose 9.13.1 e MongoDB Community 9.0.8. Foram testados os **15 endpoints CRUD e os dois endpoints de estado**, com sucessos e falhas. A instância de teste recebeu `MONGODB_URI` e `PORT` pela sessão de execução.

| Cenário | Evidência observada |
| --- | --- |
| CRUD | Cada coleção retornou `[]` vazia, aceitou cadastro com 201, retornou registros em consultas e atualizações com 200 e excluiu com 204 sem corpo. O `PUT` preservou os campos omitidos. |
| Dados inválidos ou alvo ausente | Os testes verificaram 400 para IDs malformados, JSON incompleto, nomes ausentes ou inválidos, tipos incorretos, campos desconhecidos, `_id`, timestamps, `__v` e operadores no corpo. IDs válidos sem registro retornaram 404 em busca, atualização e exclusão. |
| Vínculos | Foram aceitos clã com vila válida e ninja com clã e vila válidos, inclusive com vilas distintas. Referências malformadas ou inexistentes na criação e atualização retornaram 400. Cadastros sem referências e remoções com `null` foram aceitos. |
| Exclusões bloqueadas | Uma vila com clã, uma vila com ninja e um clã com ninja retornaram 409. Depois de remover os vínculos, as exclusões retornaram 204. |
| Identificação externa | O mesmo `0` foi aceito em coleções distintas. Cadastros sem ID e com `null` foram aceitos. O `PUT` preservou o ID omitido e removeu o campo ao receber `null`. A duplicidade retornou 409 em cadastro e atualização. |
| Erro inesperado | Um repository de teste injetado lançou uma falha controlada. O fluxo Express retornou 500 e somente a mensagem pública genérica. |
| Regressão | `npm start` e `npm run dev` iniciaram e responderam em HTTP. `GET /` e `GET /health` retornaram 200 com os corpos esperados. Um teste separado simulou indisponibilidade do banco e confirmou `GET /health` com 503. |
| Isolamento | As duas execuções usaram `dattebayo_fase03_3509da7248c646e1` e `dattebayo_fase03_515df53b672b4510`. `listDatabases` confirmou a remoção de ambos. Os processos temporários e as conexões foram encerrados. |
| Revisão estática | `node --check` passou nos 24 arquivos JavaScript da aplicação. Foram conferidos 16 links relativos, as 17 rotas no guia e os cinco blocos de exemplo JSON. O manifesto e o lockfile continuam iguais aos do início da fase. |

## 12. Problemas encontrados

O ambiente restrito permitiu executar os primeiros testes HTTP, mas negou o encerramento da árvore de processos de `npm start`. A árvore foi identificada por PID e executável e encerrada em uma chamada autorizada. O banco dessa tentativa foi removido isoladamente. A segunda execução concluiu a bateria e a limpeza.

## 13. Pendências

- Implementar a busca e a importação planejadas na Fase 04.
- Definir como os campos da API externa serão convertidos em atributos locais, incluindo ranks históricos e relações opcionais.

## 14. Recomendações para a Fase 04

Após autorização humana, reutilizar `NinjaService.create(data)` depois de mapear os dados externos, preparar as referências como IDs locais e tratar a duplicidade pelo código `DUPLICATE_EXTERNAL_ID`. Usar as amostras registradas na Fase 01 para conferir o formato dos campos durante a integração. [Diagnóstico da Dattebayo API na Fase 01](01-estrutura.md)

## 15. Status final

Fase 03 concluída. A Fase 04 depende de revisão e autorização humana.
