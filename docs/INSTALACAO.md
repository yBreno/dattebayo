# Preparação do ambiente no Windows

## Fase 00 — Pré-requisitos e acesso ao repositório

A Fase 00 entrega a documentação. Use esta seção para consultar os pré-requisitos e acessar os arquivos. Os comandos de execução da aplicação são previstos para as fases seguintes.

| Ferramenta | Uso no projeto | Referência oficial |
| --- | --- | --- |
| Node.js LTS | Executar a API e usar o `fetch` nativo. A linha 24 LTS é a referência inicial. | [Instalador do Node.js](https://nodejs.org/en/download) · [Linhas LTS](https://nodejs.org/en/about/previous-releases) |
| npm | Gerenciar as dependências. Acompanha o instalador do Node.js para Windows. | [Guia do npm](https://docs.npmjs.com/downloading-and-installing-node-js-and-npm/) |
| MongoDB Community Server | Executar o banco de dados local. | [Instalação do MongoDB Community no Windows](https://www.mongodb.com/docs/manual/tutorial/install-mongodb-on-windows/) |
| Git | Clonar o repositório e acompanhar as mudanças. | [Git para Windows](https://git-scm.com/download/win) |
| MongoDB Compass (opcional) | Consultar as coleções por uma interface gráfica. | [Download do MongoDB Compass](https://www.mongodb.com/try/download/compass) |
| Postman ou Insomnia (opcionais) | Enviar requisições HTTP à API local. | [Download do Postman](https://www.postman.com/downloads/) · [Download do Insomnia](https://insomnia.rest/download) |

Na Fase 01, confirme os requisitos de Node.js das versões escolhidas de Express e Mongoose e a compatibilidade entre Mongoose e MongoDB Server. [Instalação do Express](https://expressjs.com/en/starter/installing/) · [Requisitos do Mongoose 9](https://mongoosejs.com/docs/migrating_to_9.html) · [Compatibilidade com o MongoDB](https://mongoosejs.com/docs/compatibility.html)

Se as ferramentas já estiverem instaladas, confira as versões no PowerShell.

```powershell
git --version
node --version
npm.cmd --version
```

Quem já tem uma cópia local pode abrir o PowerShell na raiz do projeto. Para obter outra cópia, execute os comandos abaixo com acesso ao repositório oficial. Caso o remoto ainda esteja vazio, o Git poderá clonar a estrutura do repositório, e os arquivos ficarão disponíveis após a publicação do primeiro commit.

```powershell
git clone https://github.com/yBreno/dattebayo.git
Set-Location .\dattebayo
git status --short --branch
```

## Fases seguintes — Instalação e execução previstas

### Dependências

Quando o `package.json` estiver disponível, execute `npm.cmd install` na raiz. Com um `package-lock.json` versionado e sincronizado, use `npm.cmd ci` em uma cópia limpa para reproduzir a instalação registrada no lockfile.

### Conexão com o MongoDB

Com o MongoDB Community instalado como serviço do Windows e em execução, a URI local prevista é `mongodb://127.0.0.1:27017/dattebayo_db`. O serviço pode ser consultado com `Get-Service -Name MongoDB` se tiver sido instalado com o nome padrão.

O exemplo abaixo propõe a variável `MONGODB_URI`. Confirme o nome da variável e como ela será carregada na Fase 01. No PowerShell, a variável definida dessa forma vale para a sessão atual e para o servidor iniciado nela.

```powershell
$env:MONGODB_URI = 'mongodb://127.0.0.1:27017/dattebayo_db'
```

### Inicialização e verificação

Quando o ponto de entrada `index.js` estiver configurado, a inicialização prevista será feita com `node .\index.js`, na mesma sessão do PowerShell. Confira a porta informada pelo servidor e a confirmação de conexão com o MongoDB.

Assim que existir uma rota `GET` documentada, use Postman, Insomnia ou `Invoke-RestMethod` para consultar o caminho publicado na porta indicada. Uma consulta bem-sucedida deve retornar o status HTTP e o JSON previstos para a rota. Quando o CRUD estiver disponível, confirme a persistência criando um registro, consultando-o após reiniciar o servidor e verificando a coleção no Compass, se disponível.

### Problemas comuns

| Sintoma | O que verificar |
| --- | --- |
| `git` ou `node` não é reconhecido | Reabra o PowerShell após a instalação e use `Get-Command` para conferir se o executável está no `PATH`. |
| `npm.ps1` é bloqueado pelo PowerShell | Execute `npm.cmd` para usar o lançador do Windows. |
| O clone pede credenciais ou informa que o repositório não foi encontrado | Confirme a URL e o acesso da sua conta do GitHub ao repositório oficial. |
| O npm informa que `package.json` está ausente | Confira se o terminal está na raiz e se a revisão da Fase 01 com o manifesto já está disponível. |
| A conexão com o MongoDB é recusada | Confira se o MongoDB está em execução e se a URI usa a porta configurada. Para testar a porta padrão, use `Test-NetConnection 127.0.0.1 -Port 27017`. |
| A porta HTTP está ocupada (`EADDRINUSE`) | Confira o processo que usa a porta com `Get-NetTCPConnection -LocalPort <porta>` e siga a configuração de porta definida para a aplicação. |
| A resposta HTTP é `404` | Confira o método, o caminho e a porta na documentação da rota. |
