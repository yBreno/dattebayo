# Tô Certo (Dattebayo)

![Node.js](https://img.shields.io/badge/Node.js-181818?style=flat-square&logo=nodedotjs&logoColor=F97316)
![JavaScript](https://img.shields.io/badge/JavaScript-F97316?style=flat-square&logo=javascript&logoColor=181818)
![Express](https://img.shields.io/badge/Express-181818?style=flat-square&logo=express&logoColor=F97316)
![MongoDB](https://img.shields.io/badge/MongoDB-F97316?style=flat-square&logo=mongodb&logoColor=181818)
![Mongoose](https://img.shields.io/badge/Mongoose-181818?style=flat-square&logo=mongoose&logoColor=F97316)

*Ninjas, clãs e vilas do universo de Naruto em uma API REST.*

Trabalho final da disciplina de Back-end do curso de Ciência da Computação. O objetivo é construir uma API para cadastrar e consultar personagens e suas relações, com dados próprios e a opção de importar personagens de uma fonte externa.

**Status.** A Fase 03 disponibilizou os 15 endpoints CRUD de Vila, Clã e Ninja, além das duas rotas de estado. A importação de personagens está prevista para a Fase 04.

[Instalação no Windows](docs/INSTALACAO.md) · [Guia da API](docs/API.md) · [Arquitetura](docs/ARQUITETURA.md) · [Relatório da Fase 03](reports/03-api.md)

## Rotas disponíveis

| Rota | Resposta |
| --- | --- |
| `GET /` | HTTP 200 com o nome do projeto. |
| `GET /health` | HTTP 200 quando o MongoDB responde ao teste de conexão ou HTTP 503 quando o banco fica indisponível após a inicialização. |
| `/api/villages`, `/api/clans`, `/api/ninjas` | Cada recurso oferece listagem, busca por ID, cadastro, atualização parcial via `PUT` e exclusão. |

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

Os três modelos têm `_id` gerado pelo Mongoose, `name` obrigatório e sem espaços nas extremidades, além de `createdAt` e `updatedAt`. Uma vila pode ter vários clãs e ninjas. Um clã pode ter vários ninjas. Os vínculos no clã e no ninja são opcionais. `externalId` aceita inteiros não negativos e tem unicidade por coleção quando informado.

Os services verificam as referências informadas e impedem a exclusão de vilas ou clãs com vínculos ativos. Os repositories executam as operações de persistência e as consultas de vínculo. [Modelagem e contratos de persistência](docs/ARQUITETURA.md#persistência-implementada-na-fase-02)

## Integração planejada

Também está prevista a pesquisa de personagens na Dattebayo API e a importação de personagens selecionados para o MongoDB local. A Fase 01 realizou consultas de diagnóstico. Na fase de integração, um serviço dedicado fará as consultas com `fetch` nativo e os campos serão mapeados para o cadastro local. [URL base da Dattebayo API](https://dattebayo-api.onrender.com) · [Documentação da Dattebayo API](https://github.com/viniciusschuelter/dattebayo-api)

## Tecnologias e arquitetura

A aplicação usa Node.js, JavaScript puro com CommonJS, Express, MongoDB e Mongoose. A integração externa usará `fetch` nativo. O versionamento usa Git e GitHub.

Um único servidor Node.js reúne os services de Vila, Clã e Ninja. Cada service tem responsabilidades de negócio próprias e contratos definidos. O `index.js` fornece explicitamente os repositories de cada service e conecta os services aos controllers e às rotas. [Documentação de arquitetura](docs/ARQUITETURA.md)

## Roadmap

| Fase | Entrega |
| --- | --- |
| 00 | Documentação inicial |
| 01 | Estrutura e configuração |
| 02 | Models e repositories |
| 03 | Services, controllers e CRUDs |
| 04 | Integração com a Dattebayo API |
| 05 | Testes, correções e documentação final |

Cada fase passa por revisão humana. Alterações no planejamento e o início da fase seguinte dependem de aprovação.
