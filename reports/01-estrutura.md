# Fase 01 — Estrutura e configuração inicial

## 1. Resumo executivo

O Tô Certo (Dattebayo) ganhou um servidor Express com conexão obrigatória ao MongoDB, configuração por variáveis de ambiente e duas rotas de estado. A execução com Node.js 24 e MongoDB 8.0 confirmou a inicialização, o modo watch e as respostas HTTP 200 e 503. As quatro consultas de diagnóstico à Dattebayo API retornaram HTTP 200.

## 2. Objetivo

Preparar a base executável do projeto conforme a arquitetura aprovada e verificar a disponibilidade da fonte externa antes da fase de integração.

## 3. Atividades realizadas

- Conferência do ambiente, seleção das dependências e geração do lockfile.
- Implementação do ponto de entrada, do módulo de conexão e das rotas iniciais.
- Consulta à documentação oficial da Dattebayo API e execução de requisições GET com `fetch` nativo.
- Atualização das instruções de instalação, do estado no README e da arquitetura implementada.

## 4. Arquivos criados e alterados

| Arquivos | Alteração |
| --- | --- |
| `package.json` e `package-lock.json` | Manifesto e versões resolvidas das dependências. |
| `.env.example` | Modelo de configuração local. |
| `index.js` | Composição e inicialização da aplicação. |
| `src/infrastructure/database/mongodb.js` | Conexão, encerramento e verificação do banco. |
| `src/presentation/routes/status.js` | Rotas HTTP iniciais. |
| `README.md`, `docs/INSTALACAO.md` e `docs/ARQUITETURA.md` | Atualização do estado do projeto, dos comandos e da arquitetura. |
| `reports/01-estrutura.md` | Evidências e pendências da fase. |

## 5. Versões e dependências

| Componente | Versão e evidência |
| --- | --- |
| Node.js e npm encontrados no `PATH` | Node.js 26.12.1 e npm 11.21.1. |
| Node.js e npm de referência | Node.js portátil 24.22.3 LTS e npm 11.19.1. O manifesto exige Node.js 24.10.0 ou superior. |
| Git | 2.51.2.windows.1. |
| MongoDB | Nenhum serviço ou executável encontrado na verificação inicial. O binário portátil de validação é MongoDB Community 8.0.30. `mongosh` não foi encontrado. |
| Express | 5.3.0, com requisito de Node.js 18 ou superior. |
| Mongoose | 9.13.1, com requisito de Node.js 20.19.0 ou superior. O driver MongoDB 7.9.1 é transitivo. |

Express e Mongoose são as duas dependências diretas. Seus requisitos de Node.js foram consultados no registro oficial antes da instalação. O MongoDB 8.0 consta na matriz de compatibilidade do Mongoose 9. [Express](https://expressjs.com/en/starter/installing/) · [Mongoose](https://mongoosejs.com/docs/migrating_to_9.html) · [Compatibilidade com MongoDB](https://mongoosejs.com/docs/compatibility.html)

## 6. Decisões técnicas

- JavaScript com CommonJS e um único servidor Express. O `index.js` fornece à camada Presentation a função de verificação do banco.
- `npm start` usa `--env-file-if-exists` e `npm run dev` acrescenta `--watch`. O requisito mínimo de Node.js corresponde à versão em que a opção de arquivo opcional saiu do estado experimental na linha 24. [Opções do Node.js 24](https://nodejs.org/docs/latest-v24.x/api/cli.html)
- Os diretórios ganham arquivos quando há implementação correspondente. As camadas previstas para as próximas fases continuam registradas na arquitetura.

## 7. Configuração do banco de dados

O módulo usa `MONGODB_URI`, com padrão `mongodb://127.0.0.1:27017/dattebayo_db`. A API usa `PORT`, com padrão `3000`. A inicialização aguarda o Mongoose selecionar um servidor, com limite de cinco segundos para essa seleção. Se a conexão falhar, o processo sai com código 1 antes de abrir a porta HTTP. A rota de saúde consulta o estado da conexão e confirma a disponibilidade com um `ping` com limite de um segundo.

## 8. Endpoints implementados

| Método e caminho | HTTP | JSON |
| --- | --- | --- |
| `GET /` | 200 | `{"name":"Tô Certo (Dattebayo)"}` |
| `GET /health` com banco disponível | 200 | `{"status":"ok","database":"connected"}` |
| `GET /health` com banco indisponível após a inicialização | 503 | `{"status":"unavailable","database":"disconnected"}` |

## 9. Resultado da verificação da API externa

Em 29/11/2026, a URL base publicada pela documentação oficial foi confirmada nas requisições abaixo. Todas devolveram `application/json` com HTTP 200, sem chave, token ou cabeçalho `Authorization`. O teste confirmou acesso público a essas consultas. [Documentação oficial da Dattebayo API](https://github.com/viniciusschuelter/dattebayo-api)

| URL consultada | HTTP | Evidência observada |
| --- | --- | --- |
| `https://dattebayo-api.onrender.com/characters?limit=1` | 200 | Lista `characters` com Naruto Uzumaki, ID numérico `1344`. O total informado foi `1431`. |
| `https://dattebayo-api.onrender.com/clans?limit=1` | 200 | Lista `clans` com Aburame, ID numérico `0`. O total informado foi `58`. |
| `https://dattebayo-api.onrender.com/villages?limit=1` | 200 | Lista `villages` com Amegakure, ID numérico `0`. O total informado foi `39`. |
| `https://dattebayo-api.onrender.com/characters?name=Naruto%20Uzumaki&limit=2` | 200 | O filtro retornou um registro, Naruto Uzumaki, com o mesmo ID `1344`. |

As listas vieram acompanhadas de `currentPage`, `pageSize` e `total`. O personagem observado traz `id`, `name`, `personal`, `rank` e outras informações, como `images` e `jutsu`. `personal.clan` veio como texto, `personal.affiliation` como lista de nomes e `rank.ninjaRank` como objeto por período da história. As amostras de clã e vila trouxeram `id`, `name` e `characters`, uma lista de IDs numéricos de personagens.

Os nomes e IDs externos podem ajudar no futuro mapeamento. O mesmo valor `0` apareceu em coleções diferentes. O rank requer um critério para reduzir os valores históricos a um campo local, e as afiliações podem incluir lugares e organizações. As duas amostras de clã e vila não trouxeram habilidade característica, país ou líder. A amostragem foi limitada a consultas GET e deixou a cobertura dos campos, erros, limites de uso e confirmação de vínculos para a integração.

## 10. Validações realizadas e respectivos resultados

- `npm ci --offline --engine-strict --ignore-scripts --no-audit --no-fund`, com Node.js 24.22.3, recriou 83 pacotes a partir do lockfile. `npm ls --depth=0` confirmou Express 5.3.0 e Mongoose 9.13.1.
- `node --check` passou nos três arquivos JavaScript com Node.js 24.22.3.
- `npm start`, com Node.js 24.22.3 e MongoDB 8.0.30 temporário em loopback, confirmou a conexão, respondeu HTTP 200 nas duas rotas e deixou `dattebayo_db` sem coleções.
- `npm run dev` carregou `MONGODB_URI` e `PORT` de `.env` em uma cópia temporária. Ao editar um módulo de rotas, reiniciou e voltou a responder HTTP 200 em `/health`.
- Após encerrar o MongoDB, `GET /health` retornou HTTP 503 e `GET /` continuou respondendo HTTP 200. O cabeçalho `Cache-Control: no-store` foi conferido nas duas respostas de saúde.
- Com o banco indisponível, `npm start` encerrou com código 1 e mostrou uma mensagem de configuração sem publicar a URI. A porta HTTP recusou conexões. O cenário foi confirmado com Node.js 24.22.3 e também com o Node.js 26.12.1 do ambiente.
- Os processos temporários de teste foram encerrados e as portas utilizadas ficaram fechadas.
- `git check-ignore` confirmou as exclusões de `.env`, `.env.local` e `node_modules` e a disponibilidade de `.env.example` e `package-lock.json` para versionamento.
- Os quatro GETs da Dattebayo API retornaram HTTP 200 e seu conteúdo foi lido como JSON.

## 11. Problemas encontrados

O Node.js instalado era da linha 26 e a porta local padrão do MongoDB retornou `ECONNREFUSED`. Foram baixados binários portáteis oficiais de Node.js 24 e MongoDB 8.0 em pasta temporária, com SHA-256 conferido. A primeira validação iniciou a tentativa de conexão antes de o MongoDB estar pronto. A execução foi repetida após o banco anunciar que estava ouvindo em loopback. As primeiras chamadas ao registro npm e à API externa retornaram `EACCES` no ambiente com rede restrita. A instalação local e os GETs foram concluídos após liberação das chamadas correspondentes.

## 12. Pendências

- Disponibilizar uma instância regular do MongoDB para o desenvolvimento no ambiente do projeto.
- Revisar os atributos e os vínculos opcionais de Vila, Clã e Ninja antes de implementar os modelos.
- Na Fase 04, definir o mapeamento dos dados externos e verificar a cobertura dos campos e o comportamento da API nas demais condições previstas.

## 13. Recomendações para a Fase 02

Após autorização humana, aprovar os atributos e as cardinalidades, implementar os modelos Mongoose e definir as operações de persistência dos repositories de acordo com as regras de relacionamento aprovadas.

## 14. Status final

Fase 01 concluída e validada com MongoDB temporário. A Fase 02 depende de revisão e autorização humana.
