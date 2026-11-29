# Tô Certo (Dattebayo)

![Node.js](https://img.shields.io/badge/Node.js-181818?style=flat-square&logo=nodedotjs&logoColor=F97316)
![JavaScript](https://img.shields.io/badge/JavaScript-F97316?style=flat-square&logo=javascript&logoColor=181818)
![Express](https://img.shields.io/badge/Express-181818?style=flat-square&logo=express&logoColor=F97316)
![MongoDB](https://img.shields.io/badge/MongoDB-F97316?style=flat-square&logo=mongodb&logoColor=181818)
![Mongoose](https://img.shields.io/badge/Mongoose-181818?style=flat-square&logo=mongoose&logoColor=F97316)

*Ninjas, clãs e vilas do universo de Naruto em uma API REST.*

Trabalho final da disciplina de Back-end do curso de Ciência da Computação. O objetivo é construir uma API para cadastrar e consultar personagens e suas relações, com dados próprios e a opção de importar personagens de uma fonte externa.

**Status.** A Fase 01 configurou o servidor Express, a conexão obrigatória com o MongoDB e as rotas HTTP iniciais. Os CRUDs e a importação permanecem no planejamento.

[Instalação no Windows](docs/INSTALACAO.md) · [Arquitetura](docs/ARQUITETURA.md) · [Relatório da Fase 01](reports/01-estrutura.md)

## Rotas disponíveis

| Rota | Resposta |
| --- | --- |
| `GET /` | HTTP 200 com o nome do projeto. |
| `GET /health` | HTTP 200 quando o MongoDB responde ao teste de conexão ou HTTP 503 quando o banco fica indisponível após a inicialização. |

## Requisitos acadêmicos

- Modelar três entidades relacionadas e oferecer operações de criação, leitura, atualização e exclusão (CRUD) para cada uma.
- Armazenar os registros em um banco SQL ou NoSQL. O projeto adotará o MongoDB.
- Consumir uma API externa e usar seus dados em uma funcionalidade do sistema.
- Organizar a aplicação com uma abordagem orientada a serviços (SOA). O professor também autorizou o uso de Clean Architecture.

A entrega incluirá o código-fonte, preferencialmente em um repositório Git, um vídeo de até cinco minutos gravado pelos alunos sem geração por IA e um arquivo de texto com o nome completo e o RA de cada integrante.

## Entidades e funcionalidades planejadas

| Entidade | Atributos preliminares |
| --- | --- |
| Vila (`Village`) | ID, nome, país e líder. |
| Clã (`Clan`) | ID, nome, habilidade característica e referência à vila. |
| Ninja (`Ninja`) | ID, nome, rank e referências à vila e ao clã. |

Cada entidade terá CRUD completo. Uma vila pode reunir vários clãs e ninjas, e um clã pode reunir vários ninjas. A modelagem considerará clãs sem vila definida e ninjas sem clã conhecido ou sem vínculo atual com uma vila. Os atributos e as regras serão revisados antes da implementação.

Também está prevista a pesquisa de personagens na Dattebayo API e a importação de personagens selecionados para o MongoDB local. A Fase 01 realizou consultas de diagnóstico. Na fase de integração, um serviço dedicado fará as consultas com `fetch` nativo e os campos serão mapeados para o cadastro local. [URL base da Dattebayo API](https://dattebayo-api.onrender.com) · [Documentação da Dattebayo API](https://github.com/viniciusschuelter/dattebayo-api)

## Tecnologias e arquitetura

A aplicação usa Node.js, JavaScript puro com CommonJS, Express, MongoDB e Mongoose. A integração externa usará `fetch` nativo. O versionamento usa Git e GitHub.

Um único servidor Node.js reunirá serviços de negócio com responsabilidades e contratos definidos. A Clean Architecture simplificada organiza o domínio, os serviços da aplicação, os adaptadores de infraestrutura e a comunicação HTTP. O `index.js` já conecta o adaptador de banco de dados às rotas de estado. [Documentação de arquitetura](docs/ARQUITETURA.md)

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
