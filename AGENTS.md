# Tô Certo (Dattebayo)

Trabalho final da disciplina de Back-end de Ciência da Computação. O projeto é uma API REST para vilas (`Village`), clãs (`Clan`) e ninjas (`Ninja`) do universo de Naruto.

## Escopo acadêmico

- Modele as três entidades relacionadas, implemente CRUD completo para cada uma e persista os dados no MongoDB.
- Preserve os contratos de pesquisa, importação individual e importação em massa da Dattebayo API documentados no [guia da API](docs/API.md). A Fase 07 autoriza a importação em massa apenas quando solicitada pelo endpoint. Use um banco isolado na validação e preserve os registros existentes.
- Preserve os atributos da V1 e os vínculos opcionais documentados em [Arquitetura](docs/ARQUITETURA.md#entidades-e-relacionamentos-da-v1). Obtenha aprovação antes de exigir vínculos para clãs sem vila definida ou ninjas sem vila atual ou sem clã conhecido.
- A entrega acadêmica inclui código-fonte, vídeo de até cinco minutos gravado pelos alunos sem geração por IA e `integrantes.txt` com nome completo e RA, entregue separadamente do Git. Consulte o [checklist de entrega](docs/ENTREGA.md).

## Tecnologias e arquitetura

- Use Node.js, JavaScript puro, CommonJS (`require` e `module.exports`), Express, MongoDB Community, Mongoose, `fetch` nativo, Git e GitHub.
- O escopo exclui TypeScript, Docker, Prisma, NestJS, microsserviços, frameworks de injeção de dependências, autenticação e frontend. Mantenha o código simples, legível e didático. Evite abstrações excessivas e só instale dependências necessárias ao escopo aprovado.
- Siga a Clean Architecture simplificada com um único servidor e serviços orientados a responsabilidades e contratos de negócio. Mantenha os serviços de aplicação independentes de Express e Mongoose. Use injeção manual no `index.js` quando necessário.
- Use inglês nos identificadores de código, `PascalCase` para nomes de entidades e classes, `camelCase` para funções e variáveis e nomes de diretórios em minúsculas. Escreva todos os documentos e relatórios em português brasileiro.

## Trabalho por fases

- Antes de alterar arquivos, consulte o roadmap no [README](README.md), a [arquitetura](docs/ARQUITETURA.md), a [instalação](docs/INSTALACAO.md) e os relatórios das fases anteriores em [reports](reports/).
- Trabalhe apenas na fase autorizada e dentro do escopo aprovado. Encerre após concluir a fase e aguarde autorização humana antes de iniciar a seguinte ou alterar o roadmap.
- Gere um relatório técnico em `reports/` para cada fase. Registre decisões, alterações, validações efetivamente realizadas, problemas, pendências e status final. Informe esses pontos na entrega da fase e inclua o caminho do relatório.
- A Fase 06 autorizou a documentação interativa e a Fase 07 autorizou a importação em massa. Trabalhos posteriores dependem de autorização explícita.
