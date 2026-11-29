# Checklist de entrega acadêmica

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
3. Execute `npm.cmd start`. No Postman, selecione **Import** e escolha o arquivo JSON da collection. Confira `baseUrl` em **Variables**. [Collection do Postman](../postman/Dattebayo.postman_collection.json)
4. Siga a sequência de demonstração com **Send** em cada requisição. Ela cobre o estado da aplicação, os cadastros vinculados, a importação, os conflitos e a limpeza dos registros da demonstração. [Sequência da collection](API.md#collection-do-postman)

## Pendências dos integrantes

- [ ] Confirmar com o professor a interpretação de SOA aplicada ao projeto.
- [ ] Gravar pelos próprios alunos um vídeo de até cinco minutos, sem geração por inteligência artificial. Disponibilizar o vídeo como público ou não listado.
- [ ] Disponibilizar o código-fonte ao professor por um link com acesso à revisão final.
- [ ] Preencher `integrantes.txt` com o nome completo e o RA de cada integrante. Entregar o arquivo separadamente e manter esses dados fora do repositório.
- [ ] Testar o acesso aos dois links, do vídeo e do código-fonte, com as permissões que o professor terá.
