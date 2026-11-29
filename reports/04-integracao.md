# Fase 04 — Integração com a Dattebayo API

## 1. Resumo executivo

A API ganhou duas rotas para pesquisar personagens na Dattebayo API e importar um personagem selecionado para o MongoDB. A validação confirmou a importação real de Naruto Uzumaki e Zero-Tails, o tratamento de falhas externas e o funcionamento dos 19 endpoints.

## 2. Objetivo

Consumir a Dattebayo API para pesquisar personagens e reutilizar as regras de cadastro de ninja na persistência de um personagem externo.

## 3. Atividades realizadas

- Inspeção de respostas reais da API externa antes da implementação.
- Implementação do client HTTP, service, controller e router de integração. Composição manual no `index.js` e extensão do mapeamento de erros.
- Validação com a API pública, MongoDB instalado e respostas controladas em loopback. Atualização do guia para Postman e do diagrama de integração.

## 4. Arquivos criados e alterados

| Arquivos | Alterações |
| --- | --- |
| `src/infrastructure/external/dattebayoClient.js` | Consultas GET, construção de URLs, timeout e validação mínima de respostas. |
| `src/application/services/characterImportService.js` | Pesquisa resumida, mapeamento e importação pelo serviço de ninja. |
| `src/presentation/controllers/characterImportController.js` e `src/presentation/routes/externalRoutes.js` | Dois endpoints de integração. |
| `index.js`, `src/presentation/middleware/handleError.js` e `.env.example` | Composição, mapeamento para 502 e 504 e configuração de `DATTEBAYO_API_URL`. |
| `README.md`, `docs/API.md`, `docs/ARQUITETURA.md` e `docs/INSTALACAO.md` | Rotas, exemplo para Postman, fluxo de integração e configuração. |
| `reports/04-integracao.md` | Evidências e resultado da fase. |

## 5. Verificação da API externa

Em 29/11/2026, foram executados oito GETs de diagnóstico com `fetch` no endereço oficial `https://dattebayo-api.onrender.com`, sem credenciais. A pesquisa devolveu um objeto com `characters`, `currentPage`, `pageSize` e `total`. A consulta individual bem-sucedida devolveu o objeto do personagem diretamente. [Documentação oficial da Dattebayo API](https://github.com/viniciusschuelter/dattebayo-api)

| Consulta | HTTP | Evidência observada |
| --- | --- | --- |
| `/characters?name=Naruto%20Uzumaki&limit=10` | 200 | Um resultado, ID `1344`. `pageSize` foi `10`. |
| `/characters/1344` | 200 | Naruto Uzumaki. `rank.ninjaRank` trouxe `Part I: Genin` e `Gaiden: Kage`. `personal.clan` veio como `Uzumaki` e `personal.affiliation` como lista de três nomes. |
| `/characters?name=dattebayo-validacao-sem-resultado-7ecd&limit=10` | 200 | `characters: []`, com `total: 0`. |
| `/characters/99999999` | 404 | Resposta de personagem inexistente. |
| `/characters/0` | 200 | Zero-Tails, ID `0`, com `rank` ausente. |
| `/characters?name=Kakashi&limit=10` | 200 | `rank.ninjaRank` trouxe `Part I: Jōnin` e `Blank Period: Kage`. |
| `/characters?name=Gaara&limit=10` | 200 | `rank.ninjaRank` trouxe `Part I: Genin` e `Part II: Kage`. |
| `/characters?name=Sasuke&limit=10` | 200 | Sasuke Sarutobi veio sem `rank` e com `personal.affiliation` como texto. Sasuke Uchiha veio com `rank` e afiliações em lista. |

## 6. Client implementado

`DattebayoClient` usa `URL` e `URLSearchParams` para construir os GETs. A busca envia `name` e `limit=10`. A consulta individual usa `/characters/:externalId` e confirma que o ID retornado corresponde ao solicitado. O client verifica o JSON e exige um ID numérico válido e um nome textual não vazio. `AbortSignal.timeout(10000)` limita a consulta, incluindo a leitura do corpo. `DATTEBAYO_API_URL` permite substituir o endereço público padrão.

## 7. Service implementado

`CharacterImportService.searchCharacters(name)` valida e normaliza o nome e retorna até dez resumos. `importCharacter(externalId, data)` exige um inteiro não negativo representável com exatidão em JavaScript e aceita somente `villageId` e `clanId` no corpo opcional. A importação consulta novamente a API antes de encaminhar o cadastro.

## 8. Endpoints disponibilizados

| Endpoint | Resposta |
| --- | --- |
| `GET /api/external/characters?name=Naruto` | HTTP 200 e array de resumos, inclusive vazio. |
| `POST /api/external/characters/:externalId/import` | HTTP 201 e o ninja cadastrado. |

Os dois endpoints complementam os 15 CRUDs e as duas rotas de estado. [Guia da API e exemplo no Postman](../docs/API.md#pesquisa-e-importação-da-dattebayo-api)

## 9. Mapeamento dos dados

| Dado externo | Uso |
| --- | --- |
| `id` e `name` | `externalId` numérico e nome de exibição. São usados na pesquisa e gravados na importação. |
| `rank.ninjaRank` | Primeiro texto válido em `Gaiden`, `Blank Period`, `Part II` e `Part I`, do período mais recente ao mais antigo entre os reconhecidos. Ausência de rank válido deixa o campo omitido. |
| `personal.clan` | Campo `clan` no resumo, como texto ou lista de nomes. |
| `personal.affiliation` | Campo `affiliations` no resumo, sempre como lista de nomes quando disponível. |

`villageId` e `clanId` são IDs locais fornecidos por quem solicita a importação. Clã e afiliações externos são informativos. O documento gravado usa exclusivamente os campos do model Ninja.

## 10. Reutilização dos services existentes

`CharacterImportService` recebe o client externo e `NinjaService` por injeção manual. O método `NinjaService.create(data)` valida os vínculos informados e delega a gravação ao repository existente. O índice único de `externalId` protege a inserção no MongoDB.

## 11. Tratamento de erros e duplicidade

O middleware mantém `{ "message": "..." }` para os erros. Entradas ou vínculos inválidos retornam 400. Um personagem externo inexistente retorna 404. A duplicidade reutiliza `DUPLICATE_EXTERNAL_ID` e retorna 409, preservando o ninja existente. `EXTERNAL_FAILURE` retorna 502 para falhas de comunicação ou de resposta e `EXTERNAL_TIMEOUT` retorna 504. Falhas inesperadas continuam mapeadas para 500.

## 12. Validações executadas e resultados

A bateria com Node.js 24.22.3 e MongoDB Community 9.0.8 verificou **56 respostas HTTP**, incluindo sucesso nos **19 endpoints**. A instância temporária do Express usou o banco exclusivo `dattebayo_fase04_dd9fbe1cef3e4017`.

| Origem | Evidência observada |
| --- | --- |
| Dattebayo API real | A busca por Naruto retornou `1344`, `Kage`, `Uzumaki` e a lista de afiliações. Busca sem resultado retornou `[]`. O total de ninjas no MongoDB permaneceu zero até a importação. |
| Dattebayo API real e MongoDB | Um `POST` sem corpo para `1344` retornou HTTP 201. O registro foi persistido com `rank: Kage`, sem vínculos. A reimportação retornou 409 e o registro ficou idêntico. `99999999` retornou 404. |
| Dattebayo API real e MongoDB | O ID `0` foi importado com HTTP 201 e rank omitido. Os vínculos com a vila e o clã criados no teste foram confirmados na coleção como `ObjectId`. |
| API externa simulada em loopback | A busca enviou o nome com caracteres especiais corretamente, definiu `limit=10` e limitou o resultado a dez entradas, mesmo com mais itens na origem. Foram exercitados clã em lista, afiliação em texto e fallback de rank ao encontrar um valor em branco. |
| API externa simulada em loopback | `name` ausente, vazio ou repetido, IDs externos inválidos, campos não permitidos e vínculos locais inválidos retornaram 400. Um corpo `{}` foi aceito em uma importação. |
| API externa simulada em loopback | Queda da conexão, HTTP 503 externo, HTTP 404 em busca, JSON malformado, estrutura inválida e ID divergente produziram 502. A resposta com corpo interrompido por atraso retornou 504 em aproximadamente 10 segundos, com 10.010 ms observados. |
| Regressão e limpeza | Todos os 15 CRUDs, `GET /` e `GET /health` passaram com a instância instalada. Os processos e as conexões temporários foram encerrados. `listDatabases` confirmou a remoção do banco de validação. |
| Revisão estática | `node --check` passou nos 28 arquivos JavaScript. Foram conferidos 14 links relativos, os oito blocos JSON, as 19 rotas no guia e o fluxo de integração no diagrama. O manifesto e o lockfile permaneceram iguais aos do início da fase. |

## 13. Problemas encontrados

As respostas reais variaram em campos opcionais. A lista de afiliações também apareceu como texto, e personagens consultados vieram sem rank. O mapeamento padroniza a lista de afiliações e omite campos opcionais sem valor utilizável.

## 14. Pendências e limitações

- A pesquisa e a importação dependem da disponibilidade e do formato da API externa. Cada operação faz uma consulta, com limite de tempo e sem cache ou retentativa automática na aplicação.
- A pesquisa retorna até dez resultados por solicitação. O rank usa somente os quatro períodos reconhecidos e a importação ocorre individualmente.
- Os vínculos dependem de IDs locais fornecidos no pedido. O texto das afiliações e do clã externo tem função informativa.

## 15. Recomendações para a Fase 05

Após autorização humana, repetir a regressão dos CRUDs e dos dois fluxos de integração, manter cenários de erro reproduzíveis com uma API controlada e revisar o guia de uso para a demonstração acadêmica.

## 16. Status final

Fase 04 concluída e validada. A Fase 05 aguarda revisão e autorização humana.
