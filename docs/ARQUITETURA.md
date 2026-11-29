# Arquitetura da API

## Clean Architecture simplificada

A Clean Architecture separa as regras da aplicação dos detalhes de frameworks, banco de dados e interfaces externas. As dependências de código apontam para as regras internas. Assim, uma mudança no formato HTTP ou na persistência pode ser tratada no adaptador correspondente, com os serviços protegidos desse detalhe. [Regra de dependência, por Robert C. Martin](https://www.informit.com/articles/article.aspx?p=2832399)

Para este projeto, a separação permite acompanhar o caminho de uma operação CRUD e explicar onde cada decisão acontece. O `index.js` conecta os módulos concretos por injeção manual. Os serviços da aplicação recebem as operações de que precisam e usam dados JavaScript comuns, sem importar Express ou Mongoose.

## Estrutura implementada na Fase 01

- `index.js` lê `PORT` e `MONGODB_URI`, conecta ao MongoDB e inicia o Express com `express.json()` depois de confirmar a conexão.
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
| `findByExternalId(externalId)` | Busca por um inteiro não negativo e retorna o registro ou `null` quando o valor for inválido ou estiver sem correspondência. |
| `existsByVillageId(villageId)` | Clã e Ninja. Retorna `true` se houver vínculo com a vila informada e `false` se o vínculo ou o ID estiver ausente. |
| `existsByClanId(clanId)` | Ninja. Retorna `true` se houver vínculo com o clã informado e `false` se o vínculo ou o ID estiver ausente. |

O `externalId` guarda o ID original da Dattebayo API como um número inteiro não negativo, inclusive `0`. O `_id` continua sendo o identificador local. O índice único parcial de cada coleção inclui apenas valores numéricos de `externalId`. Assim, registros manuais podem omitir esse campo e coleções diferentes podem usar o mesmo número. Na criação, `null` equivale à ausência do campo. Na atualização, omitir o campo preserva o valor existente e enviar `null` remove o campo. O MongoDB rejeita duplicidades no índice com o código `11000`. [Índices parciais do MongoDB](https://www.mongodb.com/docs/manual/core/index-partial/)

A camada Domain fica no desenho arquitetural até haver regras que justifiquem representações próprias. Os schemas de persistência ficam em Infrastructure.

## Services e API REST implementados na Fase 03

### Abordagem orientada a serviços

O projeto adota uma abordagem orientada a serviços em um único servidor Node.js. Os services de Vila, Clã e Ninja concentram as operações de negócio de cada recurso. Cada um valida seus próprios atributos e aplica as regras de relacionamento pertinentes. A integração externa está planejada como outro service.

Os três services expõem `create(data)`, `findAll()`, `findById(id)`, `updateById(id, data)` e `deleteById(id)`. Recebem dados em objetos JavaScript e IDs como strings de 24 dígitos hexadecimais. Retornam os registros processados ou a lista correspondente e sinalizam falhas esperadas com `AppError`. O `index.js` fornece explicitamente os repositories a cada service, o service a cada controller e o controller a cada router. Outra funcionalidade pode chamar o mesmo contrato e reutilizar as regras de negócio. [Guia da API e exemplos](API.md)

Os controllers usam o resultado para montar a resposta HTTP. As gravações traduzem erros de validação ou conversão do Mongoose e duplicidade do índice de `externalId` em `AppError` na camada Infrastructure. O middleware da camada Presentation mapeia os códigos de aplicação para HTTP, responde a JSON inválido e usa uma mensagem genérica para falhas inesperadas. [Tratamento de erros no Express](https://expressjs.com/guide/error-handling/)

### Responsabilidades e direção das dependências

| Camada ou componente | Responsabilidade |
| --- | --- |
| `domain/entities` | Representar Vila, Clã e Ninja e concentrar regras fundamentais das entidades. |
| `application/services` | Implementar casos de uso, aplicar regras de negócio e coordenar persistência e integração pelos contratos recebidos. |
| `infrastructure/database` | Configurar a conexão com o MongoDB. |
| `infrastructure/models` | Definir schemas e modelos do Mongoose, incluindo a representação das referências no MongoDB. |
| `infrastructure/repositories` | Executar consultas e gravações por meio dos modelos e converter documentos persistidos em dados usados pela aplicação. |
| `infrastructure/external` | Consultar a Dattebayo API via `fetch` nativo e adaptar suas respostas para o contrato da aplicação. |
| `presentation/controllers` | Interpretar parâmetros e corpo da requisição, chamar o serviço e converter resultados e erros em respostas HTTP. |
| `presentation/routes` | Associar caminhos e métodos HTTP do Express aos controllers. |
| `index.js` | Configurar o servidor, instanciar adaptadores e serviços e conectar os componentes. |

As setas mostram dependências de código e contratos. Os adaptadores de infraestrutura atendem aos contratos esperados pela aplicação. Durante a execução, os serviços chamam os adaptadores fornecidos pelo `index.js`.

```mermaid
flowchart TD
    Index["index.js · composição"] --> Presentation["Presentation · rotas e controllers"]
    Index --> Application["Application · serviços e contratos"]
    Index --> Infrastructure["Infrastructure · adaptadores"]
    Presentation --> Application
    Application --> Domain["Domain · entidades e regras fundamentais"]
    Infrastructure -->|atende aos contratos| Application
```

### Estrutura do projeto e diretórios previstos

```text
dattebayo/
├── src/
│   ├── domain/
│   │   └── entities/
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
├── reports/
├── .env.example
├── AGENTS.md
├── README.md
├── index.js
├── package.json
├── package-lock.json
├── integrantes.txt
└── .gitignore
```

## Fluxo de uma requisição HTTP

No exemplo de cadastro, o controller extrai os dados HTTP e chama o serviço. O serviço aplica as regras de negócio e solicita ao repository a gravação. O repository usa o model do Mongoose para persistir os dados. O controller devolve a resposta HTTP após o retorno do serviço.

```mermaid
sequenceDiagram
    participant C as Cliente HTTP
    participant R as Rota Express
    participant H as Controller
    participant S as Serviço de negócio
    participant P as Repository
    participant M as Model Mongoose
    participant B as MongoDB
    C->>R: Envia requisição de cadastro
    R->>H: Encaminha a requisição
    H->>S: Solicita cadastro com os dados de entrada
    S->>S: Aplica as regras de negócio
    S->>P: Solicita a gravação
    P->>M: Persiste conforme o schema
    M->>B: Grava o documento
    B-->>M: Confirma a gravação
    M-->>P: Retorna o documento
    P-->>S: Retorna os dados do cadastro
    S-->>H: Retorna o resultado da operação
    H-->>C: Responde com status HTTP e JSON
```

## Entidades e relacionamentos da V1

Uma vila pode ter zero ou mais clãs e ninjas. Um clã pode ter zero ou mais ninjas. Cada clã pode estar associado a zero ou uma vila. Cada ninja pode estar associado a zero ou uma vila e a zero ou um clã. O ninja pode pertencer a uma vila diferente da vila de seu clã. O vínculo é armazenado somente no documento que contém a referência. Uma exclusão permitida afeta somente o registro solicitado.

Os campos `_id`, `createdAt` e `updatedAt` são gerados pelo Mongoose. `name` é obrigatório e deve conter texto após o `trim`. Os campos marcados como opcionais podem ser omitidos.

```mermaid
erDiagram
    VILLAGE |o..o{ CLAN : "reúne"
    VILLAGE |o..o{ NINJA : "abriga"
    CLAN |o..o{ NINJA : "reúne"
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
- O conflito de `externalId` é identificado pelo índice único do MongoDB e traduzido na escrita. A importação poderá reutilizar o contrato do service.

As verificações de vínculo usam consultas separadas das gravações. Operações concorrentes podem se intercalar entre a consulta e a escrita. O MongoDB garante a unicidade do índice de `externalId` e os services aplicam as regras de relacionamento no fluxo convencional.

## Integração com a Dattebayo API

A busca retornará candidatos para seleção. Na importação solicitada pelo cliente, o serviço de aplicação mapeará os dados relevantes para o cadastro local e validará a entrada conforme as regras de Ninja. O adaptador em `infrastructure/external` será responsável pela comunicação HTTP via `fetch` nativo. O serviço reutilizará o cadastro de Ninja para persistir um personagem válido.

Antes de implementar, confirme a disponibilidade da API, os endpoints, o formato das respostas e quais dados têm correspondência local. O tratamento de campos ausentes e os critérios de duplicidade serão definidos com base nessa verificação. [Documentação da Dattebayo API](https://github.com/viniciusschuelter/dattebayo-api)

```mermaid
flowchart TD
    Search["Cliente solicita busca"] --> Service["Serviço da aplicação usa o contrato de consulta"]
    Service --> Adapter["Adaptador externo consulta via fetch"]
    Adapter --> API["Dattebayo API"]
    API --> Format["Adaptador interpreta a resposta"]
    Format --> Candidates["Serviço retorna os candidatos ao cliente"]
    Candidates --> Import["Cliente seleciona um personagem e solicita a importação"]
    Import --> Map["Serviço mapeia os dados para o cadastro local"]
    Map --> Validate{"Dados atendem às regras de Ninja?"}
    Validate -->|Sim| Save["Serviço de Ninja grava via repository"]
    Save --> Database[("MongoDB local")]
    Validate -->|Não| Error["Aplicação retorna erro de validação"]
```
