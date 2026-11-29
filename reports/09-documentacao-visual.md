# Reformulação visual da documentação

## Arquivos alterados

- [README](../README.md)
- [Guia de instalação](../docs/INSTALACAO.md)
- [Arquitetura](../docs/ARQUITETURA.md)
- [Referência da API](../docs/API.md)
- [Checklist de entrega](../docs/ENTREGA.md)

## Decisões visuais

O README passou a ter uma abertura centralizada, badges Shields.io em laranja e preto, atalhos de navegação e divisores entre apresentação, arquitetura e referências. As tabelas resumem recursos, tecnologias e entidades. Os procedimentos e contratos detalhados ficam nos guias. A identidade remete ao universo de Naruto pelo nome, pelo assunto e pela paleta.

## Diagramas

| Diagrama | Conteúdo |
| --- | --- |
| Arquitetura | Fluxo do cliente às três camadas, ao MongoDB e à Dattebayo API. A direção das dependências de código é explicada separadamente. |
| Entidades | Campos, tipos, IDs, referências opcionais e as três relações de um para muitos dos models. |
| Importação em massa | Endpoint, controller, service, client externo e persistência na ordem vilas, clãs e ninjas. |
| Sequência de consulta | Caminho de `GET /api/ninjas/:id` do Swagger UI ao banco e retorno HTTP. |

## Referências

O README público do S.E.N.T.R.A. foi consultado para observar a abertura, os grupos de badges, as tabelas e a ligação para a arquitetura detalhada. [S.E.N.T.R.A.](https://github.com/yBreno/S.E.N.T.R.A#readme)

A sintaxe dos diagramas segue os blocos Mermaid suportados pelo GitHub. [Documentação do GitHub](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams)

## Validações

Os campos e tipos das três entidades foram comparados com os schemas Mongoose. A consulta individual e a importação em massa foram conferidas nas rotas, nos controllers, nos services e nos repositories. As 20 rotas do guia coincidem com a especificação OpenAPI. Foram conferidos 89 links relativos, incluindo os que apontam para títulos de seção.

Os quatro diagramas foram analisados pelo Mermaid e renderizados em SVG no Chrome headless nos temas claro e escuro. `git diff --check` passou e o conjunto de alterações ficou restrito aos arquivos Markdown desta revisão.

## Limitações

A renderização foi verificada localmente com o Mermaid disponível no ambiente. A conferência diretamente no GitHub ficará para a publicação. Os resultados de execução da API continuam registrados nos relatórios das fases anteriores.
