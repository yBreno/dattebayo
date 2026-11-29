# Arquitetura da API

## Visão geral

A Clean Architecture separa as regras da aplicação dos detalhes de frameworks, banco de dados e interfaces externas. As dependências de código apontam para as regras internas. Assim, uma mudança no formato HTTP ou na persistência pode ser tratada no adaptador correspondente, com os serviços protegidos desse detalhe. [Regra de dependência, por Robert C. Martin](https://www.informit.com/articles/article.aspx?p=2832399)

Para este projeto, a separação permite acompanhar o caminho de uma operação CRUD e explicar onde cada decisão acontece. O `index.js` conecta os módulos concretos por injeção manual. Os serviços da aplicação recebem as operações de que precisam e usam dados JavaScript comuns, sem importar Express ou Mongoose.

## Inicialização e disponibilidade

- `index.js` lê `PORT` e `MONGODB_URI`, conecta ao MongoDB e inicia o Express no endereço local `127.0.0.1` com `express.json()` depois de confirmar a conexão.
- `src/infrastructure/database/mongodb.js` gerencia a conexão Mongoose. Para verificar a disponibilidade, confere o estado da conexão e envia um `ping` ao MongoDB.
- `src/presentation/routes/status.js` agrupa `GET /` e `GET /health`. O `index.js` fornece à rota a função de verificação do banco. A resposta de saúde contém apenas o estado da aplicação e do banco.

## Persistência implementada na Fase 02

Os models em `src/infrastructure/models` definem os tipos dos campos, os vínculos por `ObjectId` e os índices. Os repositories em `src/infrastructure/repositories` fazem as operações no MongoDB e retornam objetos JavaScript simples. Os valores `_id` e as referências permanecem `ObjectId` e os timestamps permanecem `Date`.

| Métodos | Contrato |
| --- | --- |
| `create(data)` | Valida e cria um registro. Retorna o objeto criado. |
| `findAll()` | Retorna um array de registros, vazio quando a coleção estiver vazia. |
| `findById(id)` | Retorna o registro ou `null` para um ID válido sem correspondência. |
| `updateById(id, data)` | Aplica os campos fornecidos com validação de schema e retorna o registro atualizado ou `null` para um ID válido sem correspondência. |
| `deleteById(id)` | Exclui e retorna o registro ou `null` para um ID válido sem correspondência. |
| `findByExternalId(externalId)` | Busca por um inteiro seguro não negativo e retorna o registro ou `null` quando o valor for inválido ou estiver sem correspondência. |
| `existsByVillageId(villageId)` | Clã e Ninja. Retorna `true` se houver vínculo com a vila informada e `false` se o vínculo ou o ID estiver ausente. |
| `existsByClanId(clanId)` | Ninja. Retorna `true` se houver vínculo com o clã informado e `false` se o vínculo ou o ID estiver ausente. |

O `externalId` guarda o ID original da Dattebayo API como um inteiro seguro não negativo, inclusive `0`. O `_id` continua sendo o identificador local. O índice único parcial de cada coleção inclui apenas valores numéricos de `externalId`. Assim, registros manuais podem omitir esse campo e coleções diferentes podem usar o mesmo número. Na criação, `null` equivale à ausência do campo. Na atualização, omitir o campo preserva o valor existente e enviar `null` remove o campo. O MongoDB rejeita duplicidades no índice com o código `11000`. [Índices parciais do MongoDB](https://www.mongodb.com/docs/manual/core/index-partial/)

Os schemas de persistência ficam em Infrastructure e as regras de negócio ficam nos services da camada Application.

## Serviços e API REST

### Abordagem orientada a serviços

O projeto adota uma abordagem orientada a serviços em um único servidor Node.js. Os services de Vila, Clã e Ninja concentram as operações de negócio de cada recurso. Cada um valida seus próprios atributos e aplica as regras de relacionamento pertinentes. `CharacterImportService` coordena a consulta externa e reutiliza o cadastro de ninja.

Os três services expõem `create(data)`, `findAll()`, `findById(id)`, `updateById(id, data)` e `deleteById(id)`. Recebem dados em objetos JavaScript e IDs como strings de 24 dígitos hexadecimais. Retornam os registros processados ou a lista correspondente e sinalizam falhas esperadas com `AppError`. O `index.js` fornece explicitamente os repositories a cada service, o service a cada controller e o controller a cada router. Outra funcionalidade pode chamar o mesmo contrato e reutilizar as regras de negócio. [Guia da API e exemplos](API.md)

Os services têm responsabilidades e contratos explícitos e colaboram por chamadas de função no mesmo processo. A inicialização, a implantação, a escala e as falhas do processo são compartilhadas. A interpretação dessa abordagem para o requisito de SOA deve ser confirmada com o professor. [Checklist de entrega](ENTREGA.md)

Os controllers usam o resultado para montar a resposta HTTP. As gravações traduzem erros de validação ou conversão do Mongoose e duplicidade do índice de `externalId` em `AppError` na camada Infrastructure. O middleware da camada Presentation mapeia os códigos de aplicação para HTTP, responde a JSON inválido e usa uma mensagem genérica para falhas inesperadas. [Tratamento de erros no Express](https://expressjs.com/guide/error-handling/)

### Responsabilidades e direção das dependências

| Camada ou componente | Responsabilidade |
| --- | --- |
| `application/services` | Implementar casos de uso, aplicar regras de negócio e coordenar persistência e integração pelos contratos recebidos. |
| `infrastructure/database` | Configurar a conexão com o MongoDB. |
| `infrastructure/models` | Definir schemas e modelos do Mongoose, incluindo a representação das referências no MongoDB. |
| `infrastructure/repositories` | Executar consultas e gravações por meio dos modelos e converter documentos persistidos em dados usados pela aplicação. |
| `infrastructure/external` | Consultar a Dattebayo API via `fetch` nativo e adaptar suas respostas para o contrato da aplicação. |
| `presentation/controllers` | Interpretar parâmetros e corpo da requisição, chamar o serviço e converter resultados e erros em respostas HTTP. |
| `presentation/routes` | Associar caminhos e métodos HTTP do Express aos controllers. |
| `presentation/middleware` | Converter erros em respostas HTTP públicas. |
| `index.js` | Configurar o servidor, instanciar adaptadores e serviços e conectar os componentes. |

O router `swaggerRoutes.js` serve a interface em `/docs` e a [especificação OpenAPI](openapi.json) em `/docs/openapi.json`. Essas duas rotas de apresentação documentam os 20 endpoints funcionais. A especificação usa `/` como URL do servidor para enviar requisições à mesma origem, inclusive com uma porta personalizada. A interface usa os arquivos locais do pacote e mantém o validador remoto desativado.

### Fluxo de execução

As setas representam chamadas e operações em tempo de execução.

```mermaid
flowchart TB
    Client["Cliente HTTP / Swagger UI"]
    subgraph P["Presentation"]
        Routes["Routes"] --> Controllers["Controllers"]
    end
    subgraph A["Application"]
        Services["Services de CRUD e importação"]
    end
    subgraph I["Infrastructure"]
        Repositories["Repositories"] --> Models["Models Mongoose"]
        External["DattebayoClient"]
    end
    Client --> Routes
    Controllers --> Services
    Services --> Repositories
    Services --> External
    Models --> Mongo[("MongoDB")]
    External --> API["Dattebayo API externa"]
```

### Direção das dependências de código

Os controllers dependem dos serviços que recebem e os serviços operam pelos contratos dos objetos injetados. Application não importa Express, Mongoose ou os adaptadores concretos. O `index.js` importa e conecta as três camadas. Os adaptadores traduzem falhas para `AppError`, definido em Application.

### Estrutura do projeto

```text
dattebayo/
├── src/
│   ├── application/
│   │   ├── errors/
│   │   └── services/
│   ├── infrastructure/
│   │   ├── database/
│   │   ├── models/
│   │   ├── repositories/
│   │   └── external/
│   └── presentation/
│       ├── controllers/
│       ├── middleware/
│       └── routes/
├── docs/
├── postman/
├── reports/
├── .env.example
├── AGENTS.md
├── README.md
├── index.js
├── package.json
├── package-lock.json
└── .gitignore
```

## Fluxo de uma requisição HTTP

O diagrama acompanha a consulta de um ninja por ID, do Swagger UI à coleção `ninjas`.

```mermaid
sequenceDiagram
    participant UI as Swagger UI
    participant R as Ninja Routes
    participant C as Ninja Controller
    participant S as Ninja Service
    participant P as Ninja Repository
    participant M as Ninja Model
    participant DB as MongoDB
    UI->>R: GET /api/ninjas/:id
    R->>C: findById
    C->>S: findById(id)
    S->>S: Valida o formato do ObjectId
    S->>P: findById(id)
    P->>M: findById(id).lean().exec()
    M->>DB: Consulta ninjas por _id
    DB-->>M: Documento ou null
    M-->>P: Resultado da consulta
    P-->>S: Registro ou null
    S-->>C: Registro quando encontrado
    C-->>UI: HTTP 200 com JSON
```

O middleware retorna HTTP 400 para um ID malformado e HTTP 404 para um ID válido sem registro.

## Entidades e relacionamentos da V1

Uma vila pode ter zero ou mais clãs e ninjas. Um clã pode ter zero ou mais ninjas. Cada clã pode estar associado a zero ou uma vila. Cada ninja pode estar associado a zero ou uma vila e a zero ou um clã. O ninja pode pertencer a uma vila diferente da vila de seu clã. O vínculo é armazenado somente no documento que contém a referência. Uma exclusão permitida afeta somente o registro solicitado.

Os campos `_id`, `createdAt` e `updatedAt` são gerados pelo Mongoose. `name` é obrigatório e deve conter texto após o `trim`. Os campos marcados como opcionais podem ser omitidos.

```mermaid
erDiagram
    VILLAGE |o..o{ CLAN : "reúne clãs"
    VILLAGE |o..o{ NINJA : "abriga ninjas"
    CLAN |o..o{ NINJA : "reúne ninjas"
    VILLAGE {
        ObjectId _id PK
        String name "obrigatório"
        String country "opcional"
        String leader "opcional"
        Number externalId "opcional, único na coleção"
        Date createdAt
        Date updatedAt
    }
    CLAN {
        ObjectId _id PK
        String name "obrigatório"
        String ability "opcional"
        ObjectId villageId FK "opcional"
        Number externalId "opcional, único na coleção"
        Date createdAt
        Date updatedAt
    }
    NINJA {
        ObjectId _id PK
        String name "obrigatório"
        String rank "opcional"
        ObjectId villageId FK "opcional"
        ObjectId clanId FK "opcional"
        Number externalId "opcional, único na coleção"
        Date createdAt
        Date updatedAt
    }
```

### Regras aplicadas pelos services

As referências Mongoose indicam o tipo e o model relacionado. Os services verificam a existência dos vínculos informados, tratam valores `null` como ausência de vínculo e protegem a exclusão dos registros referenciados.

- O service de clã consulta a vila referenciada no cadastro e quando o vínculo é alterado.
- O service de ninja consulta a vila e o clã referenciados no cadastro e quando os vínculos são alterados.
- O service de vila impede a exclusão com clãs ou ninjas vinculados. O de clã impede a exclusão com ninjas vinculados. O de ninja permite a exclusão normal.
- `PUT` usa atualização parcial. Campos omitidos mantêm o valor registrado. Referências enviadas como `null` ficam sem associação e `externalId: null` remove o campo.
- O conflito de `externalId` é identificado pelo índice único do MongoDB e traduzido na escrita. A importação usa o mesmo contrato do cadastro de ninja e o mesmo tratamento de duplicidade.

As verificações de vínculo usam consultas separadas das gravações. Operações concorrentes podem se intercalar entre a consulta e a escrita. O MongoDB garante a unicidade do índice de `externalId` e os services aplicam as regras de relacionamento no fluxo convencional.

## Integração com a Dattebayo API

### Importação em massa

O `BulkImportService` recebe o client externo, os três services de cadastro e os repositories já usados pela aplicação. O client solicita até 100 registros por página e confere `currentPage`, `pageSize`, `total`, a quantidade recebida e IDs repetidos. As etapas de vilas, clãs e ninjas processam uma página por vez. Uma falha de página encerra a etapa afetada. As demais etapas ainda podem gravar seus registros válidos.

O service indexa os candidatos por ID de membro e por nome externo, comparado após `trim` e conversão para minúsculas. Cada referência de ninja requer um único candidato entre as listas de membros e os nomes reconhecidos no campo pessoal. Para vincular um clã a uma vila, todos os IDs válidos da lista devem corresponder a uma só vila pelas listas de membros, sem membros ausentes ou ambíguos. Um catálogo incompleto suspende os vínculos que dependem dele. O destino é identificado pelo `externalId` e gravado como `ObjectId` local, mesmo que o nome do destino tenha sido editado no MongoDB.

O service consulta o `externalId` antes de criar e trata a duplicidade confirmada pelo índice como registro ignorado. Uma trava em memória impede duas execuções concorrentes no mesmo processo. Gravações anteriores a uma falha são preservadas e a nova execução acrescenta somente registros ausentes. Alterações na origem durante a paginação podem exigir nova execução. [Contrato da importação em massa](API.md#importação-em-massa)

```mermaid
flowchart TB
    UI["POST /api/external/import-all"] --> Controller["BulkImportController"]
    Controller --> Bulk["BulkImportService"]
    Bulk --> Client["DattebayoClient"]
    Client --> API["Dattebayo API · páginas sequenciais"]
    Bulk --> V["1. Vilas · VillageService.create"]
    V --> C["2. Clãs · ClanService.create"]
    C --> N["3. Ninjas · NinjaService.create"]
    V --> Persist["Repositories e models"]
    C --> Persist
    N --> Persist
    Persist --> DB[("MongoDB")]
    N --> Summary["Resumo da execução"]
    Summary -.-> Controller
```

As setas numeradas mostram a ordem das etapas. Cada uma consulta registros existentes por `externalId` antes de criar. O controller devolve o resumo com o status HTTP correspondente.

### Pesquisa e importação individual

O `index.js` fornece `DattebayoClient` e `NinjaService` ao `CharacterImportService`. O client em `infrastructure/external` consulta a URL de `DATTEBAYO_API_URL` ou o endereço padrão `https://dattebayo-api.onrender.com`. Usa `fetch` nativo com limite de dez segundos, confere o JSON e valida `id` e `name` antes de entregar os dados ao service. [Documentação da Dattebayo API](https://github.com/viniciusschuelter/dattebayo-api)

Na busca, `CharacterImportService.searchCharacters(name)` valida o nome e resume até dez resultados sem persistência. Na importação, `importCharacter(externalId, data)` solicita o objeto individual à API, confere a resposta por meio do client e encaminha `externalId`, `name`, `rank` quando disponível e os vínculos locais fornecidos para `NinjaService.create(data)`. O rank usa o primeiro texto válido entre `Gaiden`, `Blank Period`, `Part II` e `Part I`, nessa ordem. Clã e afiliações externos servem apenas para exibição. O NinjaService valida os vínculos e o repository grava o registro no MongoDB.

O middleware responde com 404 para personagem inexistente, 409 para duplicidade, 502 para falha de comunicação ou resposta inválida e 504 quando a consulta excede o limite de tempo. A integração depende da disponibilidade e do formato da API externa. As consultas usam acesso direto à origem, sem cache ou retentativa automática na aplicação. [Guia de pesquisa e importação](API.md#pesquisa-e-importação-da-dattebayo-api)
