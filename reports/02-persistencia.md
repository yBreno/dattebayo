# Fase 02 — Models e Repositories

## 1. Resumo executivo

Os models e repositories de Vila, Clã e Ninja foram implementados e validados com o MongoDB Community instalado. As três coleções aceitaram registros sem identificador externo e rejeitaram duplicatas de identificadores numéricos. As rotas `GET /` e `GET /health` responderam HTTP 200 durante a verificação.

## 2. Objetivo da fase

Implementar os schemas da V1, as operações de persistência e as consultas de relacionamento que serão usadas pelos services.

## 3. Atividades realizadas

- Criação dos três schemas Mongoose e dos três repositories em CommonJS.
- Definição de índices únicos parciais para `externalId` e das operações de consulta por referência.
- Validação com Node.js, Mongoose e o MongoDB Community instalado. Atualização do README, da arquitetura e das instruções permanentes para agentes.

## 4. Arquivos criados e alterados

| Arquivos | Alteração |
| --- | --- |
| `src/infrastructure/models/village.js`, `clan.js` e `ninja.js` | Schemas, coleções, referências e timestamps. |
| `src/infrastructure/models/externalId.js` | Definição compartilhada do campo e do índice de identificação externa. |
| `src/infrastructure/repositories/villageRepository.js`, `clanRepository.js` e `ninjaRepository.js` | Operações de persistência e consultas de relacionamento. |
| `src/infrastructure/repositories/buildUpdate.js` | Montagem da atualização parcial, incluindo a remoção explícita de `externalId`. |
| `README.md`, `docs/ARQUITETURA.md` e `AGENTS.md` | Modelagem definitiva da V1, diagrama Mermaid, contratos e regras futuras. |
| `reports/02-persistencia.md` | Evidências e resultado da fase. |

## 5. Estrutura dos models

Todos os schemas têm `_id` do tipo `ObjectId` gerado automaticamente, `name` do tipo `String` obrigatório e com `trim`, além de `createdAt` e `updatedAt` do tipo `Date` gerados por `timestamps`. `externalId` é um `Number` opcional e comum às três coleções.

| Model | Coleção | Outros campos opcionais |
| --- | --- | --- |
| `Village` | `villages` | `country` e `leader` como `String`. |
| `Clan` | `clans` | `ability` como `String` e `villageId` como `ObjectId`. |
| `Ninja` | `ninjas` | `rank` como `String`, `villageId` e `clanId` como `ObjectId`. |

## 6. Relacionamentos implementados

`Clan.villageId` e `Ninja.villageId` referenciam `Village`. `Ninja.clanId` referencia `Clan`. Cada referência é opcional. Uma vila pode ter zero ou mais clãs e ninjas, e um clã pode ter zero ou mais ninjas. Os vínculos ficam nos documentos de clã e ninja. O ninja pode pertencer a uma vila diferente da vila do clã. A existência do registro referenciado e as restrições de exclusão serão verificadas pelos services.

## 7. Métodos dos repositories

Os três repositories oferecem `create(data)`, `findAll()`, `findById(id)`, `updateById(id, data)`, `deleteById(id)` e `findByExternalId(externalId)`. Buscas, atualizações e exclusões sem correspondência para um ID válido retornam `null`. Atualizações retornam o objeto resultante e executam as validações do schema.

Clã e Ninja oferecem `existsByVillageId(villageId)`. Ninja também oferece `existsByClanId(clanId)`. As consultas de vínculo retornam booleanos. [Contratos de persistência](../docs/ARQUITETURA.md#persistência-implementada-na-fase-02)

## 8. Estratégia de identificação externa

Cada coleção tem o índice `externalId_1`, com `unique: true` e filtro parcial `{ externalId: { $type: 'number' } }`. O schema exige um inteiro não negativo e aceita `0`. Na criação, um valor ausente ou `null` resulta na omissão do campo. Na atualização, um campo omitido preserva o valor anterior e `null` remove o campo. O `_id` identifica o registro local. Os repositories aguardam a inicialização do model antes de criar ou atualizar registros para que a unicidade esteja ativa. [Índices parciais do MongoDB](https://www.mongodb.com/docs/manual/core/index-partial/)

## 9. Decisões arquiteturais

- Os schemas e as operações Mongoose ficam em Infrastructure. A camada Domain permanece no planejamento até que regras próprias justifiquem sua implementação.
- As consultas usam `lean()` e as criações usam `toObject()` para retornar objetos JavaScript simples. Os tipos `ObjectId` e `Date` são preservados.
- A atualização aceita os campos definidos para o model e aplica operadores do MongoDB internamente. Os repositories tratam persistência e deixam as decisões sobre vínculos e exclusão para a camada Application.

## 10. Validações realizadas e resultados

As verificações usaram MongoDB Community 9.0.8 instalado, Mongoose 9.13.1 e o Node.js 24.22.3 já disponível da Fase 01. A verificação complementar usou o Node.js 26.12.1 do ambiente. Os testes foram executados com scripts temporários e as bibliotecas existentes.

| Verificação | Evidência observada |
| --- | --- |
| Sintaxe JavaScript | `node --check` passou nos 11 arquivos JavaScript da aplicação. |
| CRUD e consultas | Os três repositories criaram, listaram, buscaram, atualizaram e excluíram registros. Operações por ID válido ausente retornaram `null`. Datas de criação foram preservadas nas atualizações e `updatedAt` avançou. |
| Nomes | Os três models aplicaram `trim` e rejeitaram nome ausente, nulo ou vazio após o `trim`. A atualização também rejeitou nome em branco. |
| Identificadores externos | Os três models rejeitaram negativos, fracionários, não finitos, strings e booleanos na criação e atualização. Múltiplos registros sem ID externo foram persistidos. A remoção com `null` eliminou o campo do documento. O mesmo `0` foi aceito nas três coleções. |
| Índices reais | `collection.indexes()` confirmou `externalId_1` único e parcial nas três coleções. Duplicatas na criação e na atualização produziram erro `11000`. Em duas criações concorrentes no repository de Ninja, uma foi aceita e a outra recebeu `11000`. |
| Referências | As três referências foram lidas diretamente do MongoDB como `ObjectId`. Foram aceitos registros sem vínculos e um ninja vinculado a uma vila diferente da vila de seu clã. Uma referência inexistente foi persistida, e a exclusão da vila manteve seu clã. |
| Consultas de vínculo | Os três métodos retornaram `true` com registros vinculados e `false` com IDs sem vínculo ou ausentes. |
| Rotas existentes | `GET /` e `GET /health` retornaram HTTP 200 e os corpos esperados com o servidor conectado ao banco de validação. |
| Isolamento | Os bancos `dattebayo_fase02_95360b007e7c4574` e `dattebayo_fase02_c6eac013790b43d7` foram usados exclusivamente na validação. Após a limpeza, `listDatabases` confirmou a ausência dos dois bancos. O processo HTTP temporário e as conexões de teste foram encerrados. `dattebayo_db` ficou fora das verificações. |
| Documentação | Os destinos de 11 links relativos foram conferidos. O diagrama Mermaid foi revisado em texto, incluindo as três cardinalidades opcionais e as três referências. |

## 11. Problemas encontrados

A instância instalada respondeu às conexões e permitiu concluir os testes. A verificação complementar cobriu chamadas das consultas de vínculo com argumentos ausentes para evitar que registros sem referência fossem interpretados como associados.

## 12. Pendências

- Implementar nos services a verificação da existência dos vínculos e as restrições de exclusão da Fase 03.
- Definir na camada Application o tratamento de duplicidade e reutilizá-lo na futura importação externa.

## 13. Recomendações para a Fase 03

Após autorização humana, usar os contratos dos repositories nos services, validar as referências opcionais no cadastro e na atualização, proteger a exclusão de vilas e clãs vinculados e manter a exclusão normal de ninjas. Mapear os resultados e os erros de persistência para HTTP nos controllers da fase.

## 14. Status final

Fase 02 concluída e validada com o MongoDB instalado. A Fase 03 aguarda revisão e autorização humana.
