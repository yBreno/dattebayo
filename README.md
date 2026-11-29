# Tô Certo (Dattebayo)

![Node.js](https://img.shields.io/badge/Node.js-181818?style=flat-square&logo=nodedotjs&logoColor=F97316)
![JavaScript](https://img.shields.io/badge/JavaScript-F97316?style=flat-square&logo=javascript&logoColor=181818)
![Express](https://img.shields.io/badge/Express-181818?style=flat-square&logo=express&logoColor=F97316)
![MongoDB](https://img.shields.io/badge/MongoDB-F97316?style=flat-square&logo=mongodb&logoColor=181818)
![Mongoose](https://img.shields.io/badge/Mongoose-181818?style=flat-square&logo=mongoose&logoColor=F97316)

*Ninjas, clãs e vilas do universo de Naruto em uma API REST.*

Trabalho final da disciplina de Back-end do curso de Ciência da Computação. O objetivo é construir uma API para cadastrar e consultar personagens e suas relações, com dados próprios e a opção de importar personagens de uma fonte externa.

**Status.** A API tem 20 endpoints funcionais e duas rotas de documentação. A Fase 07 adicionou a importação em massa sob demanda. A entrega acadêmica depende dos materiais dos integrantes e da revisão final.

[Instalação no Windows](docs/INSTALACAO.md) · [Guia da API](docs/API.md) · [Arquitetura](docs/ARQUITETURA.md) · [Checklist de entrega](docs/ENTREGA.md) · [Relatório da importação em massa](reports/07-importacao-em-massa.md)

## Demonstração no navegador

Inicie o MongoDB e execute `npm start` ou `npm run dev`. Abra `http://localhost:3000/docs`, selecione uma operação e clique em **Try it out**. Preencha os dados, clique em **Execute** e confira o status HTTP e o corpo da resposta. Use a porta configurada para a aplicação. [Passo a passo](docs/API.md#swagger-ui) · [Collection opcional do Postman](postman/Dattebayo.postman_collection.json)

## Rotas disponíveis

| Rota | Resposta |
| --- | --- |
| `GET /` | HTTP 200 com o nome do projeto. |
| `GET /health` | HTTP 200 quando o MongoDB responde ao teste de conexão ou HTTP 503 quando o banco fica indisponível após a inicialização. |
| `/api/villages`, `/api/clans`, `/api/ninjas` | Cada recurso oferece listagem, busca por ID, cadastro, atualização parcial via `PUT` e exclusão. |
| `GET /api/external/characters?name=Naruto` | Pesquisa até dez personagens na Dattebayo API. |
| `POST /api/external/characters/:externalId/import` | Cadastra o personagem escolhido como ninja, com vínculos locais opcionais. |
| `POST /api/external/import-all` | Importa vilas, clãs e personagens da API externa e retorna o resumo da execução. |

## Requisitos acadêmicos

- Modelar três entidades relacionadas e oferecer operações de criação, leitura, atualização e exclusão (CRUD) para cada uma.
- Armazenar os registros em um banco SQL ou NoSQL. O projeto adotará o MongoDB.
- Consumir uma API externa e usar seus dados em uma funcionalidade do sistema.
- Organizar a aplicação com uma abordagem orientada a serviços (SOA). O professor também autorizou o uso de Clean Architecture.

A entrega incluirá o código-fonte, preferencialmente em um repositório Git, um vídeo de até cinco minutos gravado pelos alunos sem geração por IA e um arquivo de texto com o nome completo e o RA de cada integrante.

## Modelos da V1

| Entidade | Coleção | Campos opcionais |
| --- | --- | --- |
| Vila (`Village`) | `villages` | `country`, `leader`, `externalId` |
| Clã (`Clan`) | `clans` | `ability`, `villageId`, `externalId` |
| Ninja (`Ninja`) | `ninjas` | `rank`, `villageId`, `clanId`, `externalId` |

Os três modelos têm `_id` gerado pelo Mongoose, `name` obrigatório e sem espaços nas extremidades, além de `createdAt` e `updatedAt`. Uma vila pode ter vários clãs e ninjas. Um clã pode ter vários ninjas. Os vínculos no clã e no ninja são opcionais. `externalId` aceita inteiros seguros não negativos e tem unicidade por coleção quando informado.

Os services verificam as referências informadas e impedem a exclusão de vilas ou clãs com vínculos ativos. Os repositories executam as operações de persistência e as consultas de vínculo. [Modelagem e contratos de persistência](docs/ARQUITETURA.md#persistência-implementada-na-fase-02)

## Integração com a Dattebayo API

A pesquisa retorna um resumo dos personagens sem gravar no MongoDB. A importação consulta novamente o personagem pelo ID externo e reaproveita o cadastro de ninja. A URL padrão é `https://dattebayo-api.onrender.com` e pode ser configurada por `DATTEBAYO_API_URL`. [Exemplo de pesquisa e importação](docs/API.md#pesquisa-e-importação-da-dattebayo-api) · [Documentação da Dattebayo API](https://github.com/viniciusschuelter/dattebayo-api)

A importação em massa percorre todas as páginas na ordem vila, clã e ninja. Ela preserva os registros existentes pelo `externalId`, aplica vínculos locais quando há evidência inequívoca e informa resultados parciais. [Como executar a importação em massa](docs/API.md#importação-em-massa)

## Tecnologias e arquitetura

A aplicação usa Node.js, JavaScript puro com CommonJS, Express, MongoDB e Mongoose. A integração externa usa `fetch` nativo. O versionamento usa Git e GitHub.

Um único servidor Node.js reúne os services de Vila, Clã, Ninja e importação de personagens. Cada service tem responsabilidades próprias e contratos definidos. O `index.js` fornece explicitamente as dependências e conecta os services aos controllers e às rotas. [Documentação de arquitetura](docs/ARQUITETURA.md)

## Roadmap

| Fase | Entrega |
| --- | --- |
| 00 | Documentação inicial |
| 01 | Estrutura e configuração |
| 02 | Models e repositories |
| 03 | Services, controllers e CRUDs |
| 04 | Integração com a Dattebayo API |
| 05 | Testes, correções e documentação final |
| 06 | Documentação interativa com Swagger UI |
| 07 | Importação em massa da Dattebayo API |

O roadmap técnico está concluído e aguarda revisão humana final.
