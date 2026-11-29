# Arquitetura da API

## Clean Architecture simplificada

A Clean Architecture separa as regras da aplicação dos detalhes de frameworks, banco de dados e interfaces externas. As dependências de código apontam para as regras internas. Assim, uma mudança no formato HTTP ou na persistência pode ser tratada no adaptador correspondente, com os serviços protegidos desse detalhe. [Regra de dependência, por Robert C. Martin](https://www.informit.com/articles/article.aspx?p=2832399)

Para este projeto, a separação permite acompanhar o caminho de uma operação CRUD e explicar onde cada decisão acontece. O `index.js` é o ponto de composição que conecta os módulos concretos por injeção manual, quando necessário. Os serviços da aplicação receberão as operações de que precisam e usarão dados JavaScript comuns, sem importar Express ou Mongoose.

## Estrutura implementada na Fase 01

- `index.js` lê `PORT` e `MONGODB_URI`, conecta ao MongoDB e inicia o Express com `express.json()` depois de confirmar a conexão.
- `src/infrastructure/database/mongodb.js` gerencia a conexão Mongoose. Para verificar a disponibilidade, confere o estado da conexão e envia um `ping` ao MongoDB.
- `src/presentation/routes/status.js` agrupa `GET /` e `GET /health`. O `index.js` fornece à rota a função de verificação do banco. A resposta de saúde contém apenas o estado da aplicação e do banco.

Os demais diretórios do desenho arquitetural serão criados conforme suas responsabilidades forem implementadas.

## Arquitetura planejada

### Abordagem orientada a serviços

O projeto adotará uma abordagem orientada a serviços em um único servidor Node.js. Os serviços de Vila, Clã e Ninja concentrarão as operações de negócio de cada recurso. O serviço de integração orquestrará a pesquisa externa e a importação de personagens com um adaptador dedicado.

Cada contrato descreve as operações oferecidas, os dados de entrada e saída e as condições de erro. Os controllers chamam operações de negócio por esses contratos. Os serviços de negócio, por sua vez, usam contratos de persistência e de consulta externa fornecidos na composição. A orientação a serviços se materializa nessas responsabilidades e interfaces explícitas, que permitem consumir a mesma operação a partir de outros pontos de entrada sem duplicar suas regras.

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

### Estrutura futura

```text
dattebayo/
├── src/
│   ├── domain/
│   │   └── entities/
│   ├── application/
│   │   └── services/
│   ├── infrastructure/
│   │   ├── database/
│   │   ├── models/
│   │   ├── repositories/
│   │   └── external/
│   └── presentation/
│       ├── controllers/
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

## Relacionamentos entre entidades

Uma vila pode ter zero ou mais clãs e ninjas. Um clã pode ter zero ou mais ninjas. Cada clã pode estar associado a zero ou uma vila. Cada ninja pode estar associado a zero ou uma vila e a zero ou um clã. As cardinalidades são propostas para contemplar vínculos ausentes ou desconhecidos e serão revisadas com os atributos antes da implementação. Regras de obrigatoriedade que afetem esses casos dependem de aprovação.

```mermaid
erDiagram
    VILLAGE |o..o{ CLAN : "reúne"
    VILLAGE |o..o{ NINJA : "abriga"
    CLAN |o..o{ NINJA : "reúne"
```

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
