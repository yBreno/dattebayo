# Fase 05 — Revisão, validação e finalização

## 1. Resumo executivo

O desenvolvimento técnico do Tô Certo (Dattebayo) foi encerrado após a revisão do código e a regressão dos 19 endpoints. A pesquisa e a importação funcionaram com a Dattebayo API real e o MongoDB instalado. A entrega acadêmica depende da revisão humana, da confirmação do requisito de SOA com o professor e dos materiais e acessos preparados pelos integrantes.

## 2. Objetivo da fase

Verificar os requisitos acadêmicos por meio do código e de testes independentes dos relatórios anteriores, corrigir problemas concretos dentro do escopo e preparar os arquivos de demonstração e entrega.

## 3. Arquivos analisados

- `index.js` e os 27 arquivos JavaScript abaixo de `src/`, incluindo a configuração do Express, a conexão MongoDB, os models, repositories, services, controllers, routers, middleware de erros e client externo.
- `package.json`, `package-lock.json`, `.env.example` e `.gitignore`.
- `AGENTS.md`, `README.md`, os guias de instalação, arquitetura e API e os cinco relatórios das fases anteriores. As afirmações de funcionamento foram confrontadas com o código e com a regressão desta fase.

## 4. Resultado da revisão técnica

Os nomes dos módulos, a composição e os contratos são consistentes. Os controllers convertem o HTTP e delegam ao service. Os repositories mantêm o acesso ao MongoDB e traduzem os erros conhecidos de escrita. O middleware responde com mensagens públicas sem devolver o erro do driver ou sua pilha. O client externo valida o formato mínimo dos dados, distingue falha de comunicação de timeout e usa URL definida no ambiente. A auditoria do npm retornou zero avisos de vulnerabilidade para o lockfile consultado nesta fase.

## 5. Problemas encontrados e classificação

| Classificação | Achado | Decisão |
| --- | --- | --- |
| Relevante | O Express omitia o endereço de escuta e podia aceitar conexões em interfaces de rede, apesar de a aplicação acadêmica sem autenticação ser documentada para uso local. | Restringir o endereço HTTP ao loopback IPv4. [Comportamento de `server.listen` no Node.js](https://nodejs.org/api/net.html#serverlistenport-host-backlog-callback) |
| Relevante | O CRUD aceitava inteiros fora da faixa de precisão segura do JavaScript para `externalId`. A importação já exigia precisão segura. | Alinhar o validador de entrada e a validação compartilhada pelos models. |
| Relevante | `integrantes.txt` podia ser incluído acidentalmente no Git, apesar de conter dados acadêmicos pessoais. | Ignorar o arquivo e documentar a entrega separada. |
| Relevante | A arquitetura ainda mostrava diretórios planejados, e o README ainda exibia o status da Fase 04. | Atualizar o estado técnico e representar somente a estrutura existente. |
| Melhoria opcional | Os controllers repetem operações HTTP curtas, e `findByExternalId` está disponível nos repositories sem uso pelo fluxo HTTP atual. | Manter a implementação explícita e preservar os contratos de persistência aprovados. |

A revisão não identificou um problema crítico no escopo acadêmico e local.

## 6. Correções realizadas

- `index.js` passou a escutar em `127.0.0.1`, com a mesma porta configurável e os mesmos endpoints.
- `resourceValidation.js` e `externalId.js` passaram a exigir inteiros seguros não negativos. O zero, a omissão e o uso previsto de `null` permanecem no contrato. O tipo, o índice e os campos persistidos foram preservados.
- `.gitignore` passou a ignorar `integrantes.txt`. O README e os guias foram atualizados e receberam links para a collection e o checklist.

## 7. Revisão arquitetural

O `index.js` é o ponto de composição. Routers recebem controllers, controllers recebem services e services recebem repositories ou clients definidos por contratos simples e injetados manualmente. O Express é usado na composição HTTP e em Presentation. O Mongoose fica em Infrastructure. `DattebayoClient` encapsula o HTTP externo, e `CharacterImportService` chama `NinjaService.create` para aplicar as mesmas regras de validação e persistência do cadastro local.

Os services separam responsabilidades e colaboram por chamadas explícitas. O processo, a implantação e as falhas do servidor são compartilhados. O atendimento ao critério de SOA depende da interpretação do professor. [Arquitetura implementada](../docs/ARQUITETURA.md)

## 8. Validações executadas e resultados

A regressão da Fase 05 exerceu os **19 endpoints** e contou **44 respostas HTTP com asserções** na sequência de teste, mais uma consulta de disponibilidade externa feita separadamente. O ambiente usou Node.js 24.22.3 e MongoDB Community 9.0.8 instalado. Os testes foram executados com recursos nativos do Node.js e conexões isoladas.

| Verificação | Resultado nesta fase |
| --- | --- |
| 15 endpoints CRUD e 2 de estado | Os três recursos foram cadastrados, listados, consultados individualmente, atualizados e excluídos. O `PUT` preservou campos omitidos. Os três documentos foram conferidos diretamente no MongoDB. As duas rotas de estado retornaram 200. |
| Erros e relações | Dados e JSON inválidos, IDs malformados e referências inexistentes retornaram 400. Um ID local válido sem registro retornou 404. A vila e o clã vinculados retornaram 409 na exclusão e 204 após a limpeza dos vínculos. |
| Precisão do ID externo | O maior inteiro seguro foi persistido. O valor seguinte retornou 400 em cadastro e atualização e falhou na validação direta do model. O ID 0 foi aceito na importação simulada. |
| 2 endpoints externos com a API real | A pesquisa encontrou Naruto Uzumaki (`1344`) sem gravar outro ninja. A importação retornou 201 e gravou o personagem com rank `Kage`. A consulta local encontrou o registro importado. |
| Respostas externas simuladas | Foi confirmado 409 na duplicidade, 404 para personagem externo inexistente, lista vazia com 200 e 502 para desconexão, HTTP externo de erro, JSON malformado ou estrutura inválida. O corpo atrasado causou 504 em 10.011 ms. |
| Estado e execução local | Em teste controlado, a rota de saúde retornou 503 quando a verificação do banco sinalizou indisponibilidade. `netstat` confirmou que os servidores da aplicação escutavam apenas em `127.0.0.1`, e o acesso pelo cliente com `localhost` funcionou. |
| Isolamento | O banco exclusivo `dattebayo_fase05_0aee74fb78654734` foi removido. `listDatabases` confirmou a remoção e os processos e conexões temporários encerraram. |
| Instalação e inspeção estática | Em pasta temporária, `npm ci --offline --engine-strict` reproduziu os 83 pacotes travados. O Node.js leu as três variáveis da cópia de `.env.example` sem conectar ao banco. `node --check` passou nos 28 arquivos JavaScript. |

## 9. Collection do Postman

A collection JSON v2.1 contém 19 requisições em cinco pastas. Sua estrutura foi conferida com as regras usadas no esquema público do Postman. As requisições foram confrontadas com a documentação e exercitadas contra o Express. Os scripts de captura, seleção de ninja, proteção de exclusão sem ID e limpeza de variáveis foram emulados em Node.js. A execução pelo aplicativo Postman ficou sem validação direta, pois o aplicativo não foi encontrado neste ambiente. [Collection](../postman/Dattebayo.postman_collection.json) · [Esquema v2.1 do Postman](https://schema.postman.com/json/collection/v2.1.0/collection.json)

## 10. Revisão da documentação

O README distingue a conclusão técnica da entrega acadêmica. O guia de instalação cobre versões, comandos PowerShell e `.env`. O guia da API descreve os 19 contratos, a sequência manual no Postman e a limpeza por ID. O diagrama e a árvore arquitetural refletem os componentes atuais. O checklist reúne as evidências de código e as pendências dos integrantes. [Checklist](../docs/ENTREGA.md)

Foram conferidos 55 links relativos e oito blocos de exemplo JSON. A revisão do Git verificou `.env.example`, o lockfile, a documentação e os seis relatórios. `git check-ignore` confirmou as regras para dependências locais, arquivos de ambiente e `integrantes.txt`. A listagem de arquivos rastreados e candidatos a versionamento estava livre de arquivos temporários e binários de validação.

## 11. Matriz de atendimento aos requisitos acadêmicos

| Requisito | Evidência da Fase 05 | Estado |
| --- | --- | --- |
| Três models relacionados | Os schemas definem referências e os testes criaram clã e ninja vinculados a registros locais. | Validado |
| CRUD para cada entidade | Os 15 endpoints de Vila, Clã e Ninja foram exercitados. | Validado |
| Persistência SQL ou NoSQL | Os registros foram consultados diretamente nas três coleções MongoDB. | Validado |
| API externa usada em funcionalidade | Naruto Uzumaki foi pesquisado na API real e persistido pelo fluxo de importação. | Validado |
| Aplicação orientada a serviços | Services têm contratos próprios, dependências explícitas e reutilização no fluxo externo. | Implementado. Aceite acadêmico a confirmar |
| Código-fonte acessível, vídeo e identificação | O checklist organiza as ações e verificações de acesso dos integrantes. | Entrega pelos integrantes |

## 12. Limitações conhecidas

- Consultas e gravações de relacionamento são operações separadas. Requisições concorrentes podem intercalar essas operações.
- A integração depende do serviço público, tem timeout de dez segundos e mostra até dez resultados. O rank usa quatro períodos reconhecidos e a importação é individual.
- Os services compartilham um único processo Node.js. A aplicação foi validada para uso local.

## 13. Pendências para entrega

Após a revisão humana, confirmar o critério de SOA, disponibilizar a revisão final do código ao professor, gravar pelos próprios alunos um vídeo de até cinco minutos e disponibilizá-lo como público ou não listado. Entregar `integrantes.txt` separadamente e verificar o acesso aos links do vídeo e do código. [Checklist de entrega acadêmica](../docs/ENTREGA.md)

## 14. Inventário final de dependências

| Tipo | Versão ou quantidade |
| --- | --- |
| Direta e de execução | Express 5.3.0 e Mongoose 9.13.1. |
| Transitiva | 81 entradas no lockfile, incluindo o driver MongoDB 7.9.1. |
| Total travado | 83 entradas de pacotes, excluindo a raiz. Lockfile versão 3. |
| Desenvolvimento | Nenhuma dependência declarada. |
| Runtime | Node.js 24.10.0 ou superior no manifesto. MongoDB Community 9.0.8 na validação final. |

O manifesto e o lockfile foram preservados. O npm informou zero vulnerabilidades nesta consulta.

## 15. Status final do projeto

Desenvolvimento técnico concluído e entregue para revisão humana final. A entrega acadêmica permanece pendente das ações dos integrantes e da confirmação com o professor.
