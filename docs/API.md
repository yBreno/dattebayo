# API REST do Tô Certo (Dattebayo)

A URL base local é `http://localhost:3000`. Use a porta mostrada pelo servidor se `PORT` tiver sido configurada. [Instalação e execução](INSTALACAO.md)

[Swagger UI](#swagger-ui) · [Rotas](#rotas) · [Campos aceitos](#campos-aceitos) · [Importação em massa](#importação-em-massa) · [Erros](#respostas-de-erro)

---

## Swagger UI

O Swagger UI é a ferramenta principal de demonstração. Ele usa a mesma origem da aplicação e exibe os 20 endpoints funcionais em cinco grupos. `GET /docs` abre a interface e `GET /docs/openapi.json` entrega a especificação OpenAPI 3.0.3. [Arquivo OpenAPI](openapi.json)

1. Inicie o MongoDB e execute `npm start` ou `npm run dev`. Para a demonstração, use um banco separado. [Configuração no Windows](INSTALACAO.md)
2. Abra `http://localhost:3000/docs` no navegador. Ajuste a porta se necessário.
3. Abra o grupo desejado e selecione uma operação. Clique em **Try it out**.
4. Preencha os parâmetros e o corpo JSON quando aplicáveis. Para operações por ID local ou vínculos, use o `_id` retornado no cadastro ou na listagem da mesma instância.
5. Clique em **Execute** e confira o código HTTP e o corpo da resposta. As operações de escrita acessam o banco configurado para a aplicação.

Para demonstrar a integração, pesquise `Naruto Uzumaki` no grupo **Dattebayo API** e importe o ID externo `1344`. O corpo pode ficar vazio ou conter apenas os vínculos locais opcionais.

## Collection do Postman

O Postman é uma alternativa opcional. Em requisições manuais com corpo, selecione **Body → raw → JSON**. Para consultas individuais, use o `_id` retornado pela API, uma string de 24 dígitos hexadecimais.

Selecione **Import** no Postman e abra o arquivo JSON v2.1. Em **Variables** da collection, mantenha `baseUrl` em `http://localhost:3000` ou ajuste a porta da aplicação. A collection começa com `externalId = 1344`. Execute a sequência com **Send** em cada requisição, usando um banco separado para a demonstração. [Collection](../postman/Dattebayo.postman_collection.json) · [Configuração local](INSTALACAO.md)

1. Em **Status**, envie **Identificar aplicação** e **Verificar estado do banco**. Ambos retornam HTTP 200 com o banco disponível.
2. Envie **Cadastrar vila**, **Cadastrar clã** e **Cadastrar ninja**, nas respectivas pastas. Os scripts guardam os IDs locais em `villageId`, `clanId` e `ninjaId`. Os cadastros seguintes usam os IDs capturados para criar os vínculos.
3. Consulte as listagens e os registros recém-criados. Envie **Atualizar vila**, **Atualizar clã** ou **Atualizar ninja** para mostrar um `PUT` parcial.
4. Em **Dattebayo API**, envie **Pesquisar Naruto Uzumaki** e **Importar Naruto Uzumaki**. O HTTP 201 guarda o novo ID em `importedNinjaId` e preserva `ninjaId`. Mude `ninjaTarget` para `importado` nas variáveis da collection e envie **Consultar ninja** para ler o registro importado.
5. Repita **Importar Naruto Uzumaki** para obter HTTP 409 por duplicidade. Envie **Excluir vila** enquanto o clã e os ninjas ainda estão vinculados para observar outro HTTP 409.
6. Com `ninjaTarget = importado`, envie **Excluir ninja**. Mude `ninjaTarget` para `manual` e envie **Excluir ninja** novamente. Em seguida, envie **Excluir clã** e **Excluir vila**. Cada HTTP 204 limpa somente a variável do registro excluído.

## Rotas

| Método | Caminho | Resposta de sucesso |
| --- | --- | --- |
| GET | `/` | 200 · Nome do projeto |
| GET | `/health` | 200 · Estado saudável com MongoDB disponível |
| GET | `/api/villages` | 200 · Array de vilas |
| GET | `/api/villages/:id` | 200 · Vila solicitada |
| POST | `/api/villages` | 201 · Vila cadastrada |
| PUT | `/api/villages/:id` | 200 · Vila atualizada |
| DELETE | `/api/villages/:id` | 204 · Sem corpo |
| GET | `/api/clans` | 200 · Array de clãs |
| GET | `/api/clans/:id` | 200 · Clã solicitado |
| POST | `/api/clans` | 201 · Clã cadastrado |
| PUT | `/api/clans/:id` | 200 · Clã atualizado |
| DELETE | `/api/clans/:id` | 204 · Sem corpo |
| GET | `/api/ninjas` | 200 · Array de ninjas |
| GET | `/api/ninjas/:id` | 200 · Ninja solicitado |
| POST | `/api/ninjas` | 201 · Ninja cadastrado |
| PUT | `/api/ninjas/:id` | 200 · Ninja atualizado |
| DELETE | `/api/ninjas/:id` | 204 · Sem corpo |
| GET | `/api/external/characters?name=Naruto` | 200 · Até dez personagens externos |
| POST | `/api/external/characters/:externalId/import` | 201 · Ninja importado |
| POST | `/api/external/import-all` | 200 · Resumo da importação em massa concluída |

As páginas `/docs` e `/docs/openapi.json` dão acesso à documentação. As rotas da tabela são os endpoints funcionais.

As listagens retornam `[]` quando a coleção estiver vazia. As referências nas respostas aparecem como IDs locais. `GET /` retorna `{"name":"Tô Certo (Dattebayo)"}`. `GET /health` retorna `{"status":"ok","database":"connected"}` com HTTP 200. Se o MongoDB ficar indisponível depois que o servidor iniciou, `/health` retorna HTTP 503 com `{"status":"unavailable","database":"disconnected"}`.

## Campos aceitos

| Recurso | Obrigatório no cadastro | Campos opcionais |
| --- | --- | --- |
| Vila | `name` | `country`, `leader`, `externalId` |
| Clã | `name` | `ability`, `villageId`, `externalId` |
| Ninja | `name` | `rank`, `villageId`, `clanId`, `externalId` |

- `name` deve ser texto e conter algum caractere após a remoção dos espaços nas extremidades. `country`, `leader`, `ability` e `rank` aceitam strings.
- `_id`, `createdAt` e `updatedAt` são gerados pela aplicação. Campos fora da tabela e operadores do MongoDB no corpo retornam HTTP 400.
- `externalId` aceita um inteiro seguro de JavaScript entre `0` e `9007199254740991`. O valor deve ser único na coleção. Omitir ou enviar `null` no cadastro deixa o campo ausente. Em uma atualização, `null` remove o campo.
- `villageId` e `clanId` aceitam o `_id` de um registro existente ou `null` para indicar ausência de vínculo. Um ninja pode pertencer a uma vila diferente da vila de seu clã.
- Nesta API, **`PUT` é parcial**. Envie somente os campos que deseja alterar. Os demais valores são preservados. Para remover um vínculo, envie `null` no campo correspondente.

## Exemplo sequencial no Postman

Execute os três cadastros na ordem indicada e copie os IDs retornados. As variáveis `{{villageId}}`, `{{clanId}}` e `{{ninjaId}}` representam IDs gerados na sua execução.

### 1. Cadastrar Konoha

`POST {{baseUrl}}/api/villages`

```json
{
  "name": "Konoha",
  "country": "País do Fogo"
}
```

Salve `_id` da resposta como `villageId`.

### 2. Cadastrar o clã Uzumaki

`POST {{baseUrl}}/api/clans`

```json
{
  "name": "Uzumaki",
  "ability": "Técnicas de selamento",
  "villageId": "{{villageId}}"
}
```

Salve `_id` da resposta como `clanId`.

### 3. Cadastrar Naruto Uzumaki

`POST {{baseUrl}}/api/ninjas`

```json
{
  "name": "Naruto Uzumaki",
  "rank": "Genin",
  "villageId": "{{villageId}}",
  "clanId": "{{clanId}}"
}
```

Exemplo de resposta HTTP 201. Salve `_id` como `ninjaId` para as próximas requisições.

```json
{
  "_id": "674000000000000000000003",
  "name": "Naruto Uzumaki",
  "rank": "Genin",
  "villageId": "674000000000000000000001",
  "clanId": "674000000000000000000002",
  "createdAt": "2026-11-29T15:00:00.000Z",
  "updatedAt": "2026-11-29T15:00:00.000Z"
}
```

### 4. Consultar, atualizar e excluir

Envie `GET {{baseUrl}}/api/ninjas/{{ninjaId}}` para consultar o ninja. Depois, envie `PUT {{baseUrl}}/api/ninjas/{{ninjaId}}` com o corpo abaixo. A resposta HTTP 200 mantém o nome e os vínculos e atualiza `rank` e `updatedAt`.

```json
{
  "rank": "Hokage"
}
```

Para remover somente o vínculo do ninja com a vila, envie outro `PUT` com `{"villageId":null}`.

Outros exemplos de atualização parcial.

| Requisição | Corpo JSON |
| --- | --- |
| `PUT {{baseUrl}}/api/villages/{{villageId}}` | `{"leader":"Naruto Uzumaki"}` |
| `PUT {{baseUrl}}/api/clans/{{clanId}}` | `{"ability":"Técnicas de selamento e grande vitalidade"}` |

Para excluir os registros do exemplo, envie `DELETE` para o ninja, depois para o clã e por fim para a vila, usando seus IDs. Cada exclusão bem-sucedida retorna HTTP 204 com corpo vazio. A exclusão da vila retorna HTTP 409 se houver clãs ou ninjas vinculados. A exclusão do clã também retorna HTTP 409 se houver ninjas vinculados.

## Pesquisa e importação da Dattebayo API

As duas rotas consultam a API externa. O endereço padrão é `https://dattebayo-api.onrender.com` e pode ser alterado com `DATTEBAYO_API_URL`. [Configuração do endereço externo](INSTALACAO.md#endereço-da-dattebayo-api)

### 1. Pesquisar Naruto Uzumaki

No Postman, envie `GET {{baseUrl}}/api/external/characters` e adicione `name` com valor `Naruto Uzumaki` na aba **Params**. `name` precisa ser texto não vazio. A pesquisa retorna até dez resultados por consulta, sem persistência. Quando a busca não encontra personagens, retorna `[]` com HTTP 200.

Exemplo de resposta HTTP 200.

```json
[
  {
    "externalId": 1344,
    "name": "Naruto Uzumaki",
    "rank": "Kage",
    "clan": "Uzumaki",
    "affiliations": ["Konohagakure", "Mount Myōboku", "Allied Shinobi Forces"]
  }
]
```

`rank`, `clan` e `affiliations` aparecem quando há valores utilizáveis. `clan` pode ser texto ou uma lista de nomes. `affiliations` sempre é uma lista de nomes quando presente.

### 2. Importar o personagem escolhido

Envie `POST {{baseUrl}}/api/external/characters/1344/import`. Use os dígitos decimais de `externalId` na URL. O ID externo aceita `0` e deve ser um inteiro não negativo representável com exatidão em JavaScript. A importação usa os dados obtidos por uma nova consulta externa.

Para importar sem vínculos, deixe **Body** em **none** ou envie `{}` como JSON. Para vincular a registros locais existentes, use o `_id` retornado no cadastro de cada recurso. Por exemplo, com as variáveis criadas no [exemplo de CRUD](#exemplo-sequencial-no-postman), o corpo seria o seguinte.

```json
{
  "villageId": "{{villageId}}",
  "clanId": "{{clanId}}"
}
```

O corpo aceita somente `villageId` e `clanId`. Cada vínculo pode ser omitido ou enviado como `null`. Os vínculos usam IDs locais, e nomes de clãs e afiliações da API externa aparecem apenas no resumo. Neste fluxo, a aplicação grava um ninja por requisição.

Exemplo de resposta HTTP 201 para uma importação sem vínculos.

```json
{
  "_id": "674000000000000000000004",
  "name": "Naruto Uzumaki",
  "externalId": 1344,
  "rank": "Kage",
  "createdAt": "2026-11-29T15:00:00.000Z",
  "updatedAt": "2026-11-29T15:00:00.000Z"
}
```

O rank vem do primeiro texto válido de `rank.ninjaRank`. A ordem reconhecida, do período mais recente ao mais antigo, é `Gaiden`, `Blank Period`, `Part II`, `Part I`. Quando nenhum desses períodos tem um rank utilizável, o campo é omitido.

### 3. Consultar o ninja salvo

Use o `_id` da resposta em `GET {{baseUrl}}/api/ninjas/:id` para conferir o registro. Repetir a importação de `1344` retorna HTTP 409 e preserva o ninja existente. Um ID externo sem personagem retorna HTTP 404. Consultas externas têm limite de dez segundos e são feitas a cada solicitação.

## Importação em massa

No Swagger UI, abra **Dattebayo API → Importar todos os dados da Dattebayo API**, clique em **Try it out** e depois em **Execute**. A requisição `POST /api/external/import-all` dispensa corpo. Para demonstração, configure um banco separado. No Postman, envie a requisição equivalente individualmente na pasta **Dattebayo API**.

A operação é síncrona e pode demorar. O servidor pagina sequencialmente e grava primeiro vilas, depois clãs e por fim ninjas. O `externalId` identifica duplicatas por coleção, inclusive o valor `0`. Registros existentes são ignorados e preservados em cada reexecução, inclusive vínculos e edições manuais. Cadastros sem `externalId` são mantidos e podem coexistir com importados do mesmo nome.

Para ninjas, o serviço combina as listas de membros e os nomes reconhecidos em `personal.clan` e `personal.affiliation`. Vínculos ambíguos ou contraditórios ficam ausentes. O clã recebe uma vila quando todos os membros listados apontam inequivocamente para a mesma vila. A reexecução acrescenta registros faltantes e preserva vínculos de registros já gravados. [Estratégia de vínculos](ARQUITETURA.md#importação-em-massa)

| HTTP | Resultado |
| --- | --- |
| 200 | `completed`. As três etapas terminaram sem falhas. |
| 207 | `partial`. Houve registros importados ou ignorados e pelo menos uma falha. |
| 409 | Outra importação em massa está em andamento no mesmo processo. |
| 502 ou 504 | `failed`. A falha externa impediu progresso. O código 504 indica timeout conforme o primeiro erro registrado. |
| 500 | Falha local sem progresso ou erro interno inesperado. |

O resumo traz `received`, `imported`, `skipped`, `failed` e `paginationComplete` por coleção. `totalFailed` conta falhas dos registros efetivamente recebidos. Páginas que falharam aparecem em `errors` e não acrescentam registros desconhecidos à contagem. `errorCount` conta todos os problemas e `errors` mostra os primeiros 30. `linksEstablished` e `linksUnresolved` contam apenas os vínculos opcionais dos novos clãs e ninjas.

## Respostas de erro

Esta tabela resume as respostas com `message`. A rota de saúde usa os campos `status` e `database`. A importação em massa tem um resumo próprio para falhas de execução e resultados parciais.

| HTTP | Quando ocorre | Exemplo de corpo |
| --- | --- | --- |
| 400 | Dados ou JSON inválidos, ID malformado ou referência inexistente | `{"message":"A vila informada não existe."}` |
| 404 | Registro alvo, personagem externo ou rota inexistente | `{"message":"Personagem externo não encontrado."}` |
| 409 | `externalId` duplicado na coleção ou exclusão impedida por vínculo | `{"message":"O clã possui ninjas vinculados."}` |
| 500 | Falha inesperada ao processar a requisição | `{"message":"Ocorreu um erro interno."}` |
| 502 | Falha de comunicação ou resposta externa inválida | `{"message":"A Dattebayo API retornou uma resposta inválida."}` |
| 504 | Tempo limite da consulta à API externa | `{"message":"A Dattebayo API demorou demais para responder."}` |

Os services verificam referências e vínculos em consultas separadas das gravações. Requisições concorrentes podem intercalar essas operações. [Arquitetura da API](ARQUITETURA.md)
