# Fase 06 — Documentação interativa com Swagger UI

## 1. Resumo executivo

O Swagger UI passou a documentar os 19 endpoints funcionais e a permitir sua execução no navegador. A interface abre em `/docs` e a especificação OpenAPI 3.0.3 fica em `/docs/openapi.json`.

## 2. Arquivos criados e alterados

- Criados `docs/openapi.json`, `src/presentation/routes/swaggerRoutes.js` e este relatório.
- Atualizados `index.js`, `package.json`, `package-lock.json`, o README e os guias de API, arquitetura, instalação e entrega.

## 3. Dependência adicionada

A única nova dependência direta foi `swagger-ui-express` 5.0.1. O pacote aceita Express 4 e 5 e declara suporte a Node.js a partir de 0.10.32. O projeto mantém Express 5.3.0, Mongoose 9.13.1 e Node.js a partir de 24.10.0. O lockfile registrou `swagger-ui-dist` 5.36.0 e `@scarf/scarf` 1.4.0 como dependências transitivas do novo pacote. [Swagger UI Express](https://github.com/scottie1984/swagger-ui-express)

## 4. Implementação do Swagger UI

O router retorna HTTP 308 em `/docs` para abrir `/docs/` e serve o JSON e os arquivos estáticos locais. A especificação usa `/` como URL do servidor, o que mantém as requisições na mesma origem e porta da interface. O validador remoto está desativado. O Express conserva o endereço de escuta `127.0.0.1`.

## 5. Personalizações visuais

A interface usa o título **Tô Certo! (Dattebayo)**, o subtítulo **API de gerenciamento do universo ninja.** e o título personalizado da aba. A barra superior foi ocultada, o cabeçalho usa preto com destaque laranja e as cores dos métodos HTTP são as do Swagger UI. Os cinco grupos iniciam recolhidos e as operações disponibilizam **Try it out**.

## 6. Cobertura dos endpoints

As cinco categorias são Status, Villages, Clans, Ninjas e Dattebayo API. Os schemas e erros reutilizáveis descrevem os IDs locais, `externalId` numérico, referências opcionais, `PUT` parcial, respostas 204 sem corpo, conflitos e falhas externas. Os IDs de registros mostrados nas respostas são ilustrativos. Para executar operações que usam IDs locais, o guia orienta copiar os valores retornados pela própria aplicação. [Guia do Swagger UI](../docs/API.md#swagger-ui)

## 7. Validações realizadas

| Verificação | Resultado observado |
| --- | --- |
| Inicialização e documentação | Node.js 24.22.3 e MongoDB Community 9.0.8. `/docs` retornou 308 e `/docs/`, o JSON OpenAPI e quatro arquivos CSS/JS retornaram 200. |
| Estrutura OpenAPI | Conferidos versão, cinco grupos, 19 pares de método e caminho, parâmetros obrigatórios, schemas de corpo, referências internas e ausência de corpo em respostas 204. |
| Regressão funcional | A bateria principal verificou 26 respostas HTTP, cobrindo as rotas de documentação, os assets e os 19 endpoints funcionais. O teste usou os exemplos JSON de cadastro e atualização de vila, clã e ninja. A pesquisa externa real encontrou Naruto Uzumaki e a importação gravou seu rank `Kage` no MongoDB isolado. |
| Navegador | O Chrome headless renderizou os cinco grupos recolhidos, o título e o cabeçalho laranja. **Try it out** executou `GET /` e `POST /api/villages`. O exemplo de Konohagakure foi confirmado no MongoDB. As requisições observadas na página usaram somente a origem local. |
| Isolamento | Os processos de teste foram encerrados. Cada banco exclusivo da regressão foi removido e sua ausência foi confirmada por `listDatabases`. |

## 8. Problemas encontrados

A primeira automação de navegador acionou o contêiner visual da operação e não encontrou **Try it out**. Ao usar o botão da operação, a interação funcionou e devolveu a resposta esperada. O ajuste ocorreu no roteiro temporário de validação.

## 9. Limitações

O documento OpenAPI descreve manualmente os contratos. Alterações futuras nas rotas precisam atualizar a especificação. As operações **Try it out** escrevem no banco configurado e as duas operações de integração dependem da disponibilidade da Dattebayo API.

## 10. Status final

Fase 06 concluída e entregue para revisão humana. O Swagger UI é o meio principal de demonstração e a collection do Postman permanece como alternativa.
