# Preparação do ambiente no Windows

Este guia leva do clone à primeira requisição no Swagger UI. Use o PowerShell na raiz do projeto após clonar o repositório.

[Pré-requisitos](#pré-requisitos-e-acesso-ao-repositório) · [Instalação](#instalação-e-execução) · [Verificação](#inicialização-e-verificação) · [Problemas comuns](#problemas-comuns)

---

## Pré-requisitos e acesso ao repositório

| Ferramenta | Uso no projeto | Referência oficial |
| --- | --- | --- |
| Node.js LTS | Executar a API. Use a linha 24 LTS, a partir da versão 24.10.0. | [Instalador do Node.js](https://nodejs.org/en/download) · [Linhas LTS](https://nodejs.org/en/about/previous-releases) |
| npm | Gerenciar as dependências. Acompanha o instalador do Node.js para Windows. | [Guia do npm](https://docs.npmjs.com/downloading-and-installing-node-js-and-npm/) |
| MongoDB Community Server | Executar o banco de dados local. | [Instalação do MongoDB Community no Windows](https://www.mongodb.com/docs/manual/tutorial/install-mongodb-on-windows/) |
| Git | Clonar o repositório e acompanhar as mudanças. | [Git para Windows](https://git-scm.com/download/win) |
| MongoDB Compass (opcional) | Consultar as coleções por uma interface gráfica. | [Download do MongoDB Compass](https://www.mongodb.com/try/download/compass) |
| Navegador | Acessar o Swagger UI para testar a API. | [Instruções do Swagger UI](API.md#swagger-ui) |
| Postman ou Insomnia (opcionais) | Enviar requisições HTTP à API local. | [Download do Postman](https://www.postman.com/downloads/) · [Download do Insomnia](https://insomnia.rest/download) |

O manifesto exige Node.js 24.10.0 ou superior e usa Express 5.3.0 e Mongoose 9.13.1. A regressão final usou MongoDB Community 9.0.8. A linha MongoDB 8.0 também é compatível com o Mongoose escolhido. [Opções no Node.js 24.10.0](https://nodejs.org/download/release/v24.10.0/docs/api/cli.html) · [Compatibilidade do Mongoose com MongoDB](https://mongoosejs.com/docs/compatibility.html)

Se as ferramentas já estiverem instaladas, confira as versões no PowerShell.

```powershell
git --version
node --version
npm.cmd --version
```

Quem já tem uma cópia local pode abrir o PowerShell na raiz do projeto. Para obter uma cópia do repositório oficial, use os comandos abaixo com uma conta que tenha acesso.

```powershell
git clone https://github.com/yBreno/dattebayo.git
Set-Location .\dattebayo
git status --short --branch
```

## Instalação e execução

### Dependências

Na raiz do projeto, instale as dependências nas versões registradas no `package-lock.json`.

```powershell
npm.cmd ci
```

### Conexão com o MongoDB

Inicie o MongoDB Community antes da aplicação. Se a instalação criou o serviço padrão do Windows, confira o estado com `Get-Service -Name MongoDB`. Quando necessário, inicie o serviço com `Start-Service -Name MongoDB` em um PowerShell com permissão para gerenciar serviços. Crie o arquivo de configuração local se ele ainda não existir.

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Edite `MONGODB_URI` e `PORT` no `.env` se for necessário. Os padrões são `mongodb://127.0.0.1:27017/dattebayo_db` e `3000`. Os scripts carregam `.env` com o próprio Node.js. Variáveis já definidas na sessão do PowerShell têm precedência. O Git ignora `.env` e mantém `.env.example` disponível para versionamento. [Opções de linha de comando do Node.js](https://nodejs.org/docs/latest-v24.x/api/cli.html)

### Endereço da Dattebayo API

As rotas externas usam `https://dattebayo-api.onrender.com` por padrão. Para usar outro endereço, defina `DATTEBAYO_API_URL` no `.env` e reinicie o servidor. O acesso observado à API pública usa HTTPS e dispensa credenciais. Cada requisição externa tem um limite de dez segundos. [Documentação da Dattebayo API](https://github.com/viniciusschuelter/dattebayo-api)

### Inicialização e verificação

Execute `npm.cmd start` para iniciar a aplicação ou `npm.cmd run dev` para reiniciá-la automaticamente quando os arquivos JavaScript carregados forem alterados. O terminal confirma a conexão com o MongoDB e mostra o endereço HTTP. O Express escuta em `127.0.0.1`, disponível na máquina em que o servidor executa. Se a conexão inicial falhar, o servidor encerra com erro antes de abrir a porta.

Em outro terminal, consulte as rotas com a porta mostrada na inicialização. Com o padrão de `3000`, use os seguintes comandos.

```powershell
curl.exe -i http://localhost:3000/
curl.exe -i http://localhost:3000/health
```

`GET /` retorna HTTP 200 com `{"name":"Tô Certo (Dattebayo)"}`. `GET /health` retorna HTTP 200 com `{"status":"ok","database":"connected"}` enquanto o MongoDB responde. Se o banco ficar indisponível com o servidor já iniciado, `GET /health` retorna HTTP 503 com `{"status":"unavailable","database":"disconnected"}`. Encerre a aplicação com `Ctrl+C` no terminal em que ela foi iniciada.

Para demonstrar os cadastros em um banco separado, ajuste `MONGODB_URI` para um nome próprio, como `mongodb://127.0.0.1:27017/dattebayo_demo`, e reinicie a aplicação. Abra `http://localhost:3000/docs`, selecione uma operação, clique em **Try it out**, preencha os dados e clique em **Execute**. Confira o status HTTP e o corpo da resposta. [Guia do Swagger UI](API.md#swagger-ui)

As dependências diretas são Express 5.3.0, Mongoose 9.13.1 e Swagger UI Express 5.0.1. A interface e seus recursos estáticos são instalados pelo npm e servidos pelo Express local.

### Problemas comuns

| Sintoma | O que verificar |
| --- | --- |
| `git` ou `node` não é reconhecido | Reabra o PowerShell após a instalação e use `Get-Command` para conferir se o executável está no `PATH`. |
| `npm.ps1` é bloqueado pelo PowerShell | Execute `npm.cmd` para usar o lançador do Windows. |
| O clone pede credenciais ou informa que o repositório não foi encontrado | Confirme a URL e o acesso da sua conta do GitHub ao repositório oficial. |
| O npm informa que `package.json` está ausente | Confira se o terminal está na raiz do repositório. |
| A conexão com o MongoDB é recusada | Confira se o MongoDB está em execução e se a URI usa a porta configurada. Para testar a porta padrão, use `Test-NetConnection 127.0.0.1 -Port 27017`. |
| A porta HTTP está ocupada (`EADDRINUSE`) | Confira o processo que usa a porta com `Get-NetTCPConnection -LocalPort <porta>` e siga a configuração de porta definida para a aplicação. |
| O cliente tenta usar somente IPv6 para `localhost` | Use `http://127.0.0.1:3000` no cliente, com a porta configurada para a aplicação. |
| A resposta HTTP é `404` | Confira o método, o caminho e a porta na documentação da rota. |
| A rota externa retorna `502` ou `504` | Confira `DATTEBAYO_API_URL` e se o ambiente consegue acessar a API externa. O código `504` indica que a consulta ultrapassou o tempo limite. |
