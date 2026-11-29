# Checklist de entrega acadêmica

[Evidências técnicas](#requisitos-técnicos-e-evidências) · [Demonstração](#executar-e-demonstrar) · [Conferência da entrega](#pendências-dos-integrantes)

---

O desenvolvimento técnico do Tô Certo (Dattebayo) está concluído. A entrega acadêmica será finalizada pelos integrantes conforme a lista abaixo. [Relatório final](../reports/05-finalizacao.md)

## Requisitos técnicos e evidências

| Requisito | Evidência |
| --- | --- |
| Três modelos relacionados | Os schemas de [Vila](../src/infrastructure/models/village.js), [Clã](../src/infrastructure/models/clan.js) e [Ninja](../src/infrastructure/models/ninja.js) definem as referências locais. |
| CRUD de cada entidade | Os routers de [vilas](../src/presentation/routes/villageRoutes.js), [clãs](../src/presentation/routes/clanRoutes.js) e [ninjas](../src/presentation/routes/ninjaRoutes.js) expõem os 15 endpoints. |
| Persistência em banco | A [conexão Mongoose](../src/infrastructure/database/mongodb.js) e os [repositories](../src/infrastructure/repositories/) usam MongoDB. |
| Consumo de API externa | O [client Dattebayo](../src/infrastructure/external/dattebayoClient.js) pesquisa e consulta personagens. O [service de importação](../src/application/services/characterImportService.js) reaproveita o cadastro de ninja. |
| Orientação a serviços | Os services têm contratos e responsabilidades próprios. O [ponto de composição](../index.js) fornece as dependências manualmente em um processo Node.js. Confirme com o professor se essa interpretação atende ao requisito de SOA. A Clean Architecture foi autorizada como organização da aplicação. |

## Executar e demonstrar

1. Clone o repositório, instale Node.js 24 LTS a partir da versão 24.10.0 e tenha o MongoDB Community em execução. [Guia de instalação](INSTALACAO.md)
2. Na raiz, execute `npm.cmd ci`, copie `.env.example` para `.env` se necessário e configure `MONGODB_URI`. Para a demonstração, use um banco separado, como `dattebayo_demo`.
3. Execute `npm start` ou `npm run dev` e abra `http://localhost:3000/docs` no navegador. [Guia do Swagger UI](API.md#swagger-ui)
4. Selecione um endpoint, clique em **Try it out**, preencha os dados e clique em **Execute**. Confira o status HTTP e a resposta antes de demonstrar a próxima operação. A collection permanece disponível como alternativa. [Collection do Postman](../postman/Dattebayo.postman_collection.json)
5. Para demonstrar a importação em massa, selecione **Dattebayo API → Importar todos os dados da Dattebayo API** no Swagger UI e execute sem corpo no banco de demonstração. Aguarde o resumo e confira o estado final antes de apresentar os resultados. A execução definitiva ficará a cargo do responsável pelo projeto. [Importação em massa](API.md#importação-em-massa)

## Pendências dos integrantes

Faça esta conferência depois de testar a execução local.

- [ ] Confirmar com o professor a interpretação de SOA aplicada ao projeto.
- [ ] Gravar pelos próprios alunos um vídeo de até cinco minutos, sem geração por inteligência artificial. Disponibilizar o vídeo como público ou não listado.
- [ ] Disponibilizar o código-fonte ao professor por um link com acesso à revisão final.
- [ ] Preencher `integrantes.txt` com o nome completo e o RA de cada integrante. Entregar o arquivo separadamente e manter esses dados fora do repositório.
- [ ] Testar o acesso aos dois links, do vídeo e do código-fonte, com as permissões que o professor terá.
