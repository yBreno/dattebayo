# Fase 07 — Importação em massa da Dattebayo API

## 1. Resumo executivo

A Fase 07 autorizou a importação em massa sob demanda. A API passou a oferecer 20 endpoints funcionais. Em uma execução isolada com a origem real, foram importados 1.528 registros e os totais do resumo coincidiram com as contagens no MongoDB.

## 2. Arquivos criados e alterados

- Criados `bulkImportService.js`, `externalCharacter.js`, `externalRelations.js` na camada Application e `bulkImportController.js` na camada Presentation.
- Atualizados o client da Dattebayo API, o service de importação individual, o router externo, o middleware de erros e o ponto de composição.
- Atualizados `README.md`, `AGENTS.md`, `docs/API.md`, `docs/ARQUITETURA.md`, `docs/openapi.json`, `docs/ENTREGA.md` e a collection do Postman.

## 3. Estratégia de paginação

Os GETs de diagnóstico retornaram `currentPage`, `pageSize`, `total` e um array com a chave da coleção. As consultas com `limit=100` retornaram as duas primeiras páginas de personagens, e uma consulta com `limit=1000` retornou mil personagens. O código público do controller aplica o limite recebido ao recorte do array e não define um máximo próprio. As respostas inspecionadas não anunciaram limite de requisições por cabeçalhos de rate limit. [Documentação da API](https://github.com/viniciusschuelter/dattebayo-api) · [Controller público](https://github.com/viniciusschuelter/dattebayo-api/blob/main/src/controllers/index.controllers.ts)

O client usa até 100 itens por página, uma requisição por vez e timeout de dez segundos por requisição. Ele confere os metadados, a quantidade esperada e a presença de IDs repetidos. A contagem encerra a paginação quando os itens recebidos atingem o total informado pela origem. Nenhum total externo foi fixado na implementação.

## 4. Estratégia de importação

O service importa vilas, clãs e personagens nessa ordem. Uma falha na paginação encerra somente a etapa afetada. As demais etapas ainda podem cadastrar os registros que receberem. Um registro inválido é contado separadamente e o processamento da página continua. Os services locais de cadastro continuam responsáveis pelas validações de dados e vínculos.

As amostras completas de vilas e clãs retornaram somente `id`, `name` e `characters`. `country`, `leader` e `ability` são usados apenas se a origem fornecer texto no campo correspondente. Os personagens reutilizam a lógica da importação individual para nome e rank. A ordem dos períodos permanece Gaiden, Blank Period, Part II e Part I.

## 5. Mapeamento dos relacionamentos

As listas de membros contêm IDs externos de personagens. Para ninjas, os candidatos vêm dessas listas e dos nomes reconhecidos em `personal.clan` e `personal.affiliation`. Cada referência é atribuída somente se as evidências apontarem para um único destino local. A vila de um clã é inferida quando toda a lista de membros indica inequivocamente a mesma vila. Catálogos incompletos suspendem os vínculos dependentes. Os destinos são resolvidos pelo ID externo e gravados como ObjectIds locais.

## 6. Controle de duplicidade

Cada coleção é consultada por `externalId` antes do cadastro, inclusive para o valor `0`. O índice único continua protegendo a escrita. Um conflito de unicidade durante a criação é tratado como registro ignorado. Edições e vínculos dos registros existentes são preservados. Existe uma trava em memória para uma execução por processo.

## 7. Endpoint implementado

`POST /api/external/import-all` aceita execução sem corpo. Retorna HTTP 200 para `completed`, 207 para `partial` e 409 para execução concorrente. Falhas externas sem progresso usam 502 ou 504 e falhas locais sem progresso usam 500. O resumo distingue falhas de registros recebidos e falhas de paginação. [Contrato e instruções](../docs/API.md#importação-em-massa)

## 8. Validações realizadas

- A bateria conteve 34 verificações de resposta HTTP via Node.js. Abrangeu os 19 endpoints anteriores, o novo endpoint e as rotas da documentação.
- O servidor controlado apresentou duas páginas de vilas, duas de clãs e três de personagens na primeira passagem. Foram verificadas referências persistidas, rank, ID zero, registros sem vínculos ou rank, ambiguidades e informações contraditórias.
- Foram verificados HTTP 409 durante outra execução, HTTP 207 após falha na quarta página, recuperação em nova execução, página incompleta, ID repetido, registro inválido e HTTP 502 quando toda a origem falhou. Testes injetados confirmaram a recuperação de um conflito de unicidade e o resumo HTTP 504 em timeout.
- O Chrome headless executou **Try it out** sem corpo e recebeu o resumo `completed`. A passagem real usou Node.js 24.22.3, a API pública e MongoDB Community instalado. As contagens foram conferidas diretamente nas três coleções.
- Os processos e os dois bancos exclusivos de teste foram encerrados ou removidos. A ausência dos bancos foi conferida com `listDatabases`.

## 9. Quantidades efetivamente importadas nos testes

| Execução | Vilas | Clãs | Ninjas | Total importado | Total ignorado |
| --- | ---: | ---: | ---: | ---: | ---: |
| Controlada inicial | 2 | 3 | 5 | 10 | 1 |
| Controlada repetida | 0 | 0 | 0 | 0 | 11 |
| Controlada com falha parcial | 0 | 0 | 1 | 1 | 11 |
| Controlada após recuperação | 0 | 0 | 1 | 1 | 12 |
| API real | 39 | 58 | 1.431 | 1.528 | 0 |

A passagem real terminou com HTTP 200, zero falhas, 1.108 vínculos estabelecidos e 1.812 vínculos opcionais não resolvidos. A primeira passagem controlada estabeleceu sete vínculos e deixou seis não resolvidos. Alterações manuais e um cadastro sem ID externo foram preservados.

## 10. Problemas encontrados

Os formatos pessoais variam entre personagens, e as vilas e os clãs da amostra não fornecem atributos descritivos ou uma referência explícita de clã para vila. O mapeamento conserva apenas dados compatíveis e omite vínculos sem evidência suficiente.

## 11. Limitações

A operação é síncrona. A trava tem alcance de um processo. O resultado depende dos catálogos disponíveis durante a consulta. A reexecução insere registros ausentes e preserva os vínculos dos que já existem. O resumo lista até 30 erros e conta todas as ocorrências em `errorCount`.

## 12. Status final

Fase 07 concluída e entregue para revisão humana. A execução definitiva no banco principal fica a cargo do responsável pelo projeto no Swagger UI.
