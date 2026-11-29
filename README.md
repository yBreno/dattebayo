<h1 align="center">Tô Certo (Dattebayo)</h1>

<p align="center"><strong>API REST de ninjas, clãs e vilas do universo de Naruto.</strong></p>

<p align="center">
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-181818?style=for-the-badge&amp;logo=nodedotjs&amp;logoColor=FFB26B">
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-181818?style=for-the-badge&amp;logo=javascript&amp;logoColor=FFB26B">
  <img alt="Express" src="https://img.shields.io/badge/Express-181818?style=for-the-badge&amp;logo=express&amp;logoColor=FFB26B">
  <img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-181818?style=for-the-badge&amp;logo=mongodb&amp;logoColor=FFB26B">
  <img alt="Mongoose" src="https://img.shields.io/badge/Mongoose-181818?style=for-the-badge&amp;logo=mongoose&amp;logoColor=FFB26B">
  <img alt="Swagger UI" src="https://img.shields.io/badge/Swagger_UI-F97316?style=for-the-badge&amp;logo=swagger&amp;logoColor=181818">
</p>

<p align="center">
  <a href="#instalação-e-execução-rápida">Executar localmente</a> ·
  <a href="#swagger-ui">Testar no Swagger</a> ·
  <a href="docs/ARQUITETURA.md">Ver arquitetura</a>
</p>

---

## Sobre o projeto

O Dattebayo mantém um catálogo local de vilas, clãs e ninjas, com cadastros manuais e importação de dados da Dattebayo API.

### Contexto acadêmico

Trabalho final da disciplina de Back-end do curso de Ciência da Computação, com persistência em banco, integração externa e serviços com responsabilidades definidas.

### Objetivos

- Modelar os vínculos entre vilas, clãs e ninjas e oferecer um CRUD para cada recurso.
- Usar dados de uma API externa em um fluxo de pesquisa e importação.
- Separar a interface HTTP, as regras de negócio e a persistência para facilitar a manutenção e a demonstração.

## Funcionalidades

| Recurso | O que a API oferece |
| --- | --- |
| Cadastro local | Listar, consultar, criar, atualizar parcialmente e excluir vilas, clãs e ninjas. |
| Validação de vínculos | Verificar referências locais e impedir a exclusão de vilas ou clãs ainda vinculados. |
| Integração externa | Pesquisar personagens, importar um personagem ou executar uma importação em massa. |
| Operação | Identificar a aplicação e verificar a conexão com o MongoDB. |

## Tecnologias utilizadas

| Área | Tecnologias |
| --- | --- |
| Runtime e API | Node.js 24.10.0 ou superior, JavaScript com CommonJS e Express |
| Persistência | MongoDB Community e Mongoose |
| Integração | `fetch` nativo do Node.js |
| Documentação interativa | OpenAPI 3.0.3 e Swagger UI Express |

---

## Arquitetura

A aplicação usa uma arquitetura simplificada inspirada na Clean Architecture, conciliada com orientação a serviços. No mesmo processo Node.js, Presentation atende às requisições HTTP, Application aplica as regras de negócio e Infrastructure acessa o banco e a API externa. O `index.js` conecta essas dependências manualmente. [Diagramas e decisões de arquitetura](docs/ARQUITETURA.md)

### Entidades e relacionamentos

| Entidade | Coleção | Vínculos |
| --- | --- | --- |
| Village | `villages` | Pode reunir vários clãs e ninjas. |
| Clan | `clans` | Pode pertencer a uma vila e reunir vários ninjas. |
| Ninja | `ninjas` | Pode pertencer a uma vila e a um clã. Ambos os vínculos são opcionais. |

Os vínculos usam o `_id` do MongoDB. O `externalId` é opcional e único por coleção. [Modelo de dados](docs/ARQUITETURA.md#entidades-e-relacionamentos-da-v1)

## Integração com a Dattebayo API

A pesquisa retorna até dez personagens por nome. A importação individual cria um ninja a partir do ID externo. A importação em massa percorre vilas, clãs e personagens nessa ordem. Ela preserva registros existentes e só atribui vínculos quando encontra evidência suficiente. [Pesquisa e importação individual](docs/API.md#pesquisa-e-importação-da-dattebayo-api) · [Importação em massa](docs/API.md#importação-em-massa)

## Swagger UI

Com a aplicação em execução, abra [o Swagger UI](http://localhost:3000/docs), selecione uma operação e use **Try it out → Execute**. A interface agrupa os 20 endpoints funcionais em cinco categorias e exibe as respostas das requisições executadas. [Guia do Swagger UI](docs/API.md#swagger-ui) · [OpenAPI](docs/openapi.json)

## Instalação e execução rápida

Tenha Git e Node.js 24 LTS a partir da versão 24.10.0. Inicie o MongoDB Community Server e execute no PowerShell:

```powershell
git clone https://github.com/yBreno/dattebayo.git
Set-Location .\dattebayo
npm.cmd ci
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm.cmd start
```

Abra `http://localhost:3000/docs`. O guia de instalação cobre a porta, a conexão com o banco e a URL da API externa. [Instalação completa](docs/INSTALACAO.md)

---

## Documentação complementar

| Documento | Consulte para |
| --- | --- |
| [Instalação](docs/INSTALACAO.md) | Configurar e verificar o ambiente. |
| [Arquitetura](docs/ARQUITETURA.md) | Entender as camadas, a modelagem e os fluxos. |
| [Referência da API](docs/API.md) | Consultar rotas, exemplos e respostas HTTP. |
| [Coleção do Postman](postman/Dattebayo.postman_collection.json) | Usar uma alternativa ao Swagger UI. |
| [Checklist de entrega](docs/ENTREGA.md) | Preparar a demonstração e os materiais acadêmicos. |
| [Relatórios](reports/) | Conferir decisões e validações de cada fase. |

## Status do projeto

Implementação funcional concluída. O checklist reúne as etapas de preparação do vídeo, acesso ao código e identificação dos integrantes. [Checklist de entrega](docs/ENTREGA.md)

## Autoria e referências

Projeto acadêmico mantido no repositório de [yBreno](https://github.com/yBreno). Os dados externos vêm da [Dattebayo API](https://github.com/viniciusschuelter/dattebayo-api). A organização visual do README teve como referência o [S.E.N.T.R.A.](https://github.com/yBreno/S.E.N.T.R.A#readme).
