# Fase 00 — Documentação e planejamento inicial

## 1. Resumo executivo

A documentação inicial do Tô Certo (Dattebayo) registra os requisitos acadêmicos, o escopo da API, a arquitetura proposta, a preparação do ambiente e o planejamento das seis fases.

## 2. Objetivo da fase

Estabelecer a referência técnica para o desenvolvimento e para a revisão humana antes da configuração da aplicação.

## 3. Atividades realizadas

- Documentação do CRUD de Vila, Clã e Ninja, da persistência no MongoDB e da pesquisa e importação de personagens da Dattebayo API.
- Elaboração do guia para Windows e PowerShell e da descrição técnica da arquitetura com quatro diagramas Mermaid.
- Registro do roadmap, dos padrões para agentes e das regras de exclusão do Git.

## 4. Arquivos criados e alterados

| Arquivo criado | Conteúdo |
| --- | --- |
| [README.md](../README.md) | Apresentação, requisitos, escopo, status e roadmap. |
| [docs/INSTALACAO.md](../docs/INSTALACAO.md) | Pré-requisitos, acesso ao repositório e instruções previstas para configuração e execução. |
| [docs/ARQUITETURA.md](../docs/ARQUITETURA.md) | Camadas, contratos de serviço, relacionamentos e fluxos planejados. |
| [AGENTS.md](../AGENTS.md) | Contexto permanente e regras para o trabalho por fases. |
| [.gitignore](../.gitignore) | Exclusões de dependências locais, arquivos de ambiente, logs, temporários e arquivos do sistema operacional. |
| [reports/00-documentacao.md](00-documentacao.md) | Relatório técnico da fase. |

## 5. Decisões técnicas

- Documentada a Clean Architecture simplificada em um servidor Node.js, com contratos de serviço e composição manual no `index.js`.
- Registradas como propostas as três relações opcionais. Atributos e obrigatoriedade ficam sujeitos à revisão antes da implementação.
- Adotada a linha Node.js 24 LTS como referência inicial. `MONGODB_URI` foi sugerida para a conexão futura com `dattebayo_db`. A Fase 01 confirmará a configuração e as versões das dependências.
- Registradas convenções de nomenclatura em inglês para o código e em português brasileiro para a documentação.

## 6. Validações realizadas

- Conferência dos seis arquivos solicitados e dos destinos de 14 links relativos da documentação.
- Revisão dos requisitos acadêmicos e da consistência entre escopo, roadmap, arquitetura e instruções de instalação.
- Revisão da sintaxe e do conteúdo dos quatro diagramas Mermaid com a documentação oficial, incluindo as cardinalidades. A revisão foi textual. [Fluxogramas](https://mermaid.js.org/syntax/flowchart.html) · [Diagramas de sequência](https://mermaid.js.org/syntax/sequenceDiagram.html) · [Diagramas entidade-relacionamento](https://mermaid.js.org/syntax/entityRelationshipDiagram.html)
- Consulta às referências oficiais das ferramentas e à documentação pública da Dattebayo API. A confirmação em execução da API externa ficou para a Fase 04.
- Verificação das regras do `.gitignore` com `git check-ignore`, incluindo exemplos que devem ser ignorados e caminhos que devem ficar disponíveis para versionamento.
- Execução de `git status --short --branch --untracked-files=all`. O resultado identificou apenas os seis arquivos da fase como não rastreados na branch `main`, sem commits. A URL de `origin` foi conferida localmente.

## 7. Problemas encontrados

A consulta web ao repositório oficial do projeto não pôde ser concluída. O endereço configurado em `origin` foi conferido localmente e o estado do remoto ficou sem confirmação.

## 8. Pendências

- Receber os nomes completos e RAs dos integrantes para elaborar `integrantes.txt` e preparar a entrega acadêmica, incluindo o vídeo gravado pelos alunos.
- Revisar atributos e regras de relacionamento antes da implementação dos modelos.
- Confirmar a disponibilidade, os endpoints e o formato das respostas da Dattebayo API antes de implementar a integração.

## 9. Recomendações para a próxima fase

Após autorização humana, confirmar as versões compatíveis de Node.js, Express, Mongoose e MongoDB, definir a configuração da conexão e preparar a estrutura inicial e o ponto de entrada.

## 10. Status final

Fase 00 concluída, aguardando revisão e autorização humana para iniciar a Fase 01. O escopo executado ficou restrito à documentação e ao `.gitignore`.
