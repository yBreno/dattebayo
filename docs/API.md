# API REST do Tô Certo (Dattebayo)

A URL base local é `http://localhost:3000`. Use a porta mostrada pelo servidor se `PORT` tiver sido configurada. [Instalação e execução](INSTALACAO.md)

No Postman, crie a variável `baseUrl` com a URL base. Em `POST` e `PUT`, selecione **Body → raw → JSON** para enviar `Content-Type: application/json`. Para testar uma rota individual, substitua `:id` pelo `_id` recebido no cadastro. A API recebe esse identificador como uma string de 24 dígitos hexadecimais.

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

As listagens retornam `[]` quando a coleção estiver vazia. As referências nas respostas aparecem como IDs locais. `GET /` retorna `{"name":"Tô Certo (Dattebayo)"}`. `GET /health` retorna `{"status":"ok","database":"connected"}` com HTTP 200. Se o MongoDB ficar indisponível depois que o servidor iniciou, `/health` retorna HTTP 503 com `{"status":"unavailable","database":"disconnected"}`.

## Campos aceitos

| Recurso | Obrigatório no cadastro | Campos opcionais |
| --- | --- | --- |
| Vila | `name` | `country`, `leader`, `externalId` |
| Clã | `name` | `ability`, `villageId`, `externalId` |
| Ninja | `name` | `rank`, `villageId`, `clanId`, `externalId` |

- `name` deve ser texto e conter algum caractere após a remoção dos espaços nas extremidades. `country`, `leader`, `ability` e `rank` aceitam strings.
- `_id`, `createdAt` e `updatedAt` são gerados pela aplicação. Campos fora da tabela e operadores do MongoDB no corpo retornam HTTP 400.
- `externalId` aceita um inteiro não negativo, inclusive `0`. O valor deve ser único na coleção. Omitir ou enviar `null` no cadastro deixa o campo ausente. Em uma atualização, `null` remove o campo.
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

## Respostas de erro

| HTTP | Quando ocorre | Exemplo de corpo |
| --- | --- | --- |
| 400 | Dados ou JSON inválidos, ID malformado ou referência inexistente | `{"message":"A vila informada não existe."}` |
| 404 | Registro alvo ou rota inexistente | `{"message":"Ninja não encontrado."}` |
| 409 | `externalId` duplicado na coleção ou exclusão impedida por vínculo | `{"message":"O clã possui ninjas vinculados."}` |
| 500 | Falha inesperada ao processar a requisição | `{"message":"Ocorreu um erro interno."}` |

Os services verificam referências e vínculos em consultas separadas das gravações. Requisições concorrentes podem intercalar essas operações. [Arquitetura da API](ARQUITETURA.md)
