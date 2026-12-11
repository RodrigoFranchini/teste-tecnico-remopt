![Mercado Online: quatro cards de produtos numa prateleira, com etiquetas de preço amarelas e um produto esgotado](docs/cover.jpg)

# Mercado Online — Teste técnico Remopt

Um pequeno mercado online: a pessoa vê os produtos disponíveis, monta um carrinho e
finaliza a compra. A compra é registrada no banco e o estoque de cada produto diminui,
com a regra de **tudo ou nada**. Também tem busca por nome, histórico de compras e uma
tela de admin para cadastrar e editar produtos (com foto).

| Camada   | Tecnologia                                                       |
| -------- | ---------------------------------------------------------------- |
| Backend  | Node.js 22, TypeScript, Express, Sequelize                       |
| Banco    | PostgreSQL 16                                                    |
| Frontend | Next.js (App Router), React, TypeScript, MUI, Redux Toolkit      |
| Ambiente | Docker e Docker Compose                                          |

## Como rodar

Pré-requisito: apenas Docker (com Docker Compose v2). Na raiz do repositório:

```bash
docker compose up --build
```

Esse comando sobe o banco, roda as migrações e o seed no backend e sobe o frontend.
Não é preciso rodar `npm install` nem criar o banco à mão.

| Serviço  | Endereço                                   |
| -------- | ------------------------------------------ |
| Tela     | http://localhost:3000 (loja) e http://localhost:3000/admin (cadastro de produtos) |
| API      | http://localhost:4000 (ex.: `GET /products`) |
| Postgres | `localhost:5433` (usuário/senha `market`/`market`, banco `market`) |

O banco começa com 12 produtos de exemplo, com estoques diferentes e dois produtos
esgotados. Para recomeçar do zero (apagando compras e estoque):

```bash
docker compose down -v
```

## Como rodar os testes

Os testes do backend são de integração: sobem o app Express em memória (Supertest) e
falam com um Postgres real, num banco separado (`market_test`), criado automaticamente
na primeira subida do container do banco.

Via Docker (recomendado):

```bash
docker compose --profile test run --rm backend-test
```

Localmente (Node 22, com o banco do compose de pé em `localhost:5433`):

```bash
cd backend
npm install
npm test
```

Cenários cobertos:

- compra com sucesso, que diminui o estoque e registra pedido e itens com o preço do banco;
- compra recusada por falta de estoque, que não altera nada no banco (nem estoque, nem pedidos);
- compras com dados inválidos: carrinho vazio, quantidade zero/negativa/não inteira,
  produto inexistente e corpo mal formado;
- duas compras simultâneas do último item: só uma passa e o estoque não fica negativo;
- soma de valores sem erro de arredondamento (0,10 + 0,20 = 0,30);
- cadastro, edição e troca de foto de produtos, e busca por nome.

### Frontend

Testes com Vitest e Testing Library, em `frontend/src/**/*.test.ts(x)`. Não precisam do
banco nem da API.

```bash
docker compose --profile test run --rm frontend-test
```

Ou localmente: `cd frontend && npm install && npm test`.

Cenários cobertos:

- carrinho mantido depois de recarregar a página (e carrinho salvo corrompido é ignorado);
- regras do carrinho: soma quantidades, nunca passa do estoque, sincroniza preço e estoque
  com a lista de produtos e remove itens esgotados;
- total em centavos inteiros, sem erro de arredondamento;
- preço digitado em reais ("12,90", "1.234,50") convertido para centavos, e formatação em R$;
- no carrinho, "−" com quantidade 1 remove o item.

## Rotas da API

Base: `http://localhost:4000`. Todas as respostas são JSON. Valores em dinheiro são
**inteiros em centavos** (`1990` = R$ 19,90).

Formato de erro (todas as rotas):

```json
{ "error": { "code": "CODIGO", "message": "Mensagem legível em português", "details": {} } }
```

### `GET /health`

Verifica se a API está no ar. Resposta `200`: `{ "status": "ok" }`.

### `GET /products`

Lista os produtos em ordem de nome. `imageUrl` é o caminho da foto relativo à API
(ou `null` quando o produto não tem foto).

Parâmetro opcional `search`: filtra pelos produtos que têm o texto no nome, sem
diferenciar maiúsculas nem acentos (ex.: `GET /products?search=feijao` encontra
"Feijão carioca 1kg"). Busca em branco lista todos. Mais de 100 caracteres ou o
parâmetro repetido respondem `400 VALIDATION_ERROR`.

Resposta `200`:

```json
[
  { "id": 1, "name": "Arroz 5kg", "priceCents": 2990, "stock": 15, "imageUrl": "/images/products/arroz.jpg" },
  { "id": 2, "name": "Azeite 500ml", "priceCents": 3450, "stock": 0, "imageUrl": "/images/products/azeite.jpg" }
]
```

### `GET /images/products/{arquivo}`

Serve as fotos dos produtos (arquivos estáticos de `backend/public/images`). Ex.:
`http://localhost:4000/images/products/arroz.jpg`. Créditos em
`backend/public/images/products/CREDITS.md`.

### `POST /products`

Cadastra um produto (usado pela tela de admin). Nome único (sem diferenciar maiúsculas);
espaços sobrando no nome são removidos. O produto nasce sem foto.

Corpo:

```json
{ "name": "Arroz 5kg", "priceCents": 2990, "stock": 15 }
```

Resposta `201`: o produto criado, no formato de `GET /products`.

### `PUT /products/:id`

Substitui nome, preço e estoque de um produto (mesmo corpo de `POST /products`; todos os
campos obrigatórios). A foto não muda. Resposta `200`: o produto atualizado.

### `PUT /products/:id/image`

Troca a foto do produto. Corpo `multipart/form-data` com o arquivo no campo `image`
(JPG, PNG ou WebP, até 2 MB; o formato é conferido pelo conteúdo do arquivo, não pelo
nome). A foto fica em `GET /uploads/products/{arquivo}` e a anterior, se tiver sido
enviada pela API, é apagada. Resposta `200`: o produto com o novo `imageUrl`.

Erros das rotas de cadastro e edição:

| Status | `code`               | Quando                                                                       |
| ------ | -------------------- | ---------------------------------------------------------------------------- |
| 400    | `VALIDATION_ERROR`   | nome vazio ou com mais de 120 caracteres; preço não inteiro, menor que 1 ou acima de 99.999.999; estoque não inteiro, negativo ou acima de 1.000.000; `:id` inválido; foto ausente, acima de 2 MB ou em outro formato (`details.field` diz qual campo) |
| 404    | `PRODUCT_NOT_FOUND`  | o produto do `:id` não existe                                                |
| 409    | `PRODUCT_NAME_TAKEN` | já existe outro produto com esse nome                                        |

Em qualquer erro, nada é alterado.

### `POST /orders`

Finaliza uma compra. O corpo traz apenas produtos e quantidades; preço e total são
calculados no backend com os valores do banco.

Corpo:

```json
{ "items": [ { "productId": 1, "quantity": 2 }, { "productId": 3, "quantity": 1 } ] }
```

Resposta `201`:

```json
{
  "id": 7,
  "createdAt": "2026-12-10T18:30:00.000Z",
  "totalCents": 6970,
  "items": [
    { "productId": 1, "productName": "Arroz 5kg", "quantity": 2, "unitPriceCents": 2990, "subtotalCents": 5980 },
    { "productId": 3, "productName": "Café 500g", "quantity": 1, "unitPriceCents": 990, "subtotalCents": 990 }
  ]
}
```

Erros:

| Status | `code`               | Quando                                                                                         |
| ------ | -------------------- | ---------------------------------------------------------------------------------------------- |
| 400    | `VALIDATION_ERROR`   | corpo mal formado, carrinho vazio, quantidade zero/negativa/não inteira, `productId` inválido ou repetido |
| 404    | `PRODUCT_NOT_FOUND`  | algum `productId` não existe (`details.productIds` lista quais)                                 |
| 409    | `INSUFFICIENT_STOCK` | algum produto não tem estoque suficiente; `message` cita o(s) produto(s) e `details.products` traz `{ productId, name, available, requested }` |

Em qualquer erro, nada é gravado e nenhum estoque muda.

### `GET /orders`

Histórico de compras, da mais recente para a mais antiga. Resposta `200`: lista de
pedidos no mesmo formato da resposta de `POST /orders`.

## Decisões tomadas e por quê

- **Dinheiro em centavos (inteiro)**: evita erro de ponto flutuante (0,1 + 0,2). O banco
  guarda `INTEGER`, as contas são feitas com inteiros e a formatação em R$ acontece só
  na tela (`Intl.NumberFormat`).
- **Tudo ou nada com transação**: a criação do pedido roda numa única transação do
  Sequelize. Se qualquer verificação falha, a transação é desfeita e nada é gravado.
- **Concorrência**: os produtos do pedido são lidos com `SELECT ... FOR UPDATE`, em
  ordem de id (evita deadlock entre dois pedidos com os mesmos produtos). A segunda
  compra simultânea espera a primeira terminar e já enxerga o estoque atualizado. Como
  última barreira, a tabela tem `CHECK (stock >= 0)`.
- **Preço no momento da compra**: `order_items.unit_price_cents` guarda o preço do
  produto no momento da compra, para o histórico não mudar se o preço mudar depois.
- **Produto repetido no carrinho é recusado (400)**: o frontend já agrupa por produto;
  receber o mesmo id duas vezes indica um cliente com problema.
- **Produto inexistente responde 404** e **falta de estoque responde 409** (conflito com
  o estado atual), para a tela poder diferenciar os casos.
- **Migrações com Umzug + seed idempotente**: as tabelas são criadas na subida do
  backend; o seed só insere produtos quando a tabela está vazia, então reiniciar o
  container não duplica dados.
- **Testes contra Postgres real**: transação, `FOR UPDATE` e `CHECK` são comportamentos do
  banco; mockar o banco esconderia justamente o que precisa ser testado.
- **Carrinho no frontend com Redux Toolkit**: o estado do carrinho fica num slice; a
  quantidade é limitada ao estoque exibido. O carrinho é salvo no `localStorage` para
  sobreviver a um recarregamento da página.
- **Busca por nome no backend**: o filtro fica na API (`ILIKE` com `unaccent` do
  Postgres), para valer para qualquer cliente e ser coberto pelos testes. Ignorar acentos
  importa em português ("pao" precisa achar "Pão de forma"). `%` e `_` digitados são
  escapados para não funcionarem como curinga.
  Na tela, a busca só dispara 300 ms depois que a pessoa para de digitar, respostas
  atrasadas de buscas antigas são descartadas, e o carrinho só é sincronizado com a lista
  completa (uma lista filtrada faria o carrinho remover os itens que ficaram de fora).
- **Tela de admin (`/admin`) sem login**: lista os produtos e abre um formulário para
  cadastrar ou editar nome, preço, estoque e foto. Autenticação ficou fora do escopo do
  teste; em produção, as rotas de escrita de produtos precisariam dela.
- **Fotos enviadas pela tela**: o backend confere o formato pelos primeiros bytes do
  arquivo (nome e `Content-Type` vêm do cliente e podem mentir), aceita até 2 MB e grava
  com um nome aleatório num volume do Docker (`uploads-data`), então as fotos sobrevivem a
  rebuilds e podem ficar em cache. Ao trocar a foto, a anterior é apagada; as fotos de
  exemplo (`/images`) nunca são.
- **Edição define o estoque absoluto**: se uma compra acontecer entre abrir o formulário
  e salvar, o valor salvo vale e a baixa da compra se perde. Para um admin só é aceitável;
  com mais pessoas editando, o certo seria uma trava otimista (coluna de versão) ou
  enviar ajustes ("+10") em vez do total.

## O que ficou de fora

Em ordem de prioridade:

- **Crítico: proteger a área de admin.** Hoje a tela `/admin` e as rotas que alteram
  produtos (`POST /products`, `PUT /products/:id` e `PUT /products/:id/image`) estão
  abertas: qualquer pessoa que acesse a loja pode cadastrar produtos ou mudar preço e
  estoque. O próximo passo é exigir login com perfil de administrador nessas rotas (no
  backend, onde a proteção vale de verdade, e não só escondendo a tela) e separar a área
  de admin da parte de compra, que continua aberta a qualquer pessoa.
- **Médio: paginação da lista de produtos.** A loja mostra todos os produtos de uma vez.
  Com um catálogo maior, a lista fica longa e, para buscar por nome, é preciso voltar ao
  topo da página. Paginar a lista (com `limit` e `offset` na API) melhora a exibição. Não
  muda o que o sistema faz (compra, estoque e busca já funcionam); afeta só a experiência.

## Uso de IA

O projeto foi desenvolvido com o **Claude Code** (agente de programação da Anthropic)
como par de trabalho. A divisão de papéis foi clara: escopo, decisões de produto e de
design ficaram comigo; a IA executou, propôs alternativas e verificou o próprio trabalho.
Nada entrou na `main` sem revisão.

### Organização do trabalho

- **Regras antes do código (`CLAUDE.md`)**: a primeira tarefa foi escrever as regras do
  projeto: stack, layout, dinheiro em centavos, compra tudo ou nada, testes obrigatórios e
  convenções de Git. O agente seguiu esse arquivo em todas as etapas, e ele continua
  servindo de guia para quem chegar ao projeto, pessoa ou agente.
- **Orquestração de subagentes**: na construção do sistema mínimo, o Claude Code atuou
  como orquestrador: um subagente para o backend e outro para o frontend, trabalhando em
  paralelo, cada um em uma cópia isolada do repositório (git worktree) e na sua branch.
  O orquestrador revisou o trabalho de cada um antes do merge.
- **Uma branch por fluxo e commits pequenos**: cada fluxo (backend, Docker, busca, admin,
  testes do frontend...) teve sua branch, mergeada com `--no-ff` depois de revisada, e os
  commits seguem Conventional Commits em português, com uma intenção por commit. Por
  regra do `CLAUDE.md`, nenhum commit traz a IA como coautora.
- **Plano visível e decisões com quem decide**: cada pedido virou uma lista de passos
  acompanhada durante a execução. Quando havia uma escolha de produto (como enviar a foto
  no cadastro, visibilidade do repositório no GitHub), o agente parou e perguntou, com as
  opções e uma recomendação, em vez de decidir sozinho.

### Skills e ferramentas

- **Skill `frontend-design`**: usada no redesign da tela. Ela conduz um processo de
  design antes do código: o agente propôs cinco direções de tema, eu escolhi "Etiqueta"
  (a etiqueta de preço de gôndola de mercado), e a paleta e a tipografia foram definidas
  como tokens antes de qualquer componente. A tela foi simulada e ajustada em várias
  rodadas (fundo, fidelidade da etiqueta, posição do preço no card, tamanhos fixos) antes
  da implementação, com a diretriz explícita de evitar o visual genérico de IA.
- **Navegador embutido do Claude Code**: usado para conferir cada fluxo na tela real, em
  desktop (1280 px) e mobile (375 px): compra, falta de estoque, busca, cadastro com foto
  e erros por campo. Também serviu para escolher as fotos no Unsplash (licença gratuita,
  créditos em `backend/public/images/products/CREDITS.md`).
- **Docker como único ambiente**: testes e verificações rodaram nos containers
  (`--profile test`), do mesmo jeito que rodam para quem clonar o projeto.

### Como o resultado foi verificado

- **Testes automatizados**: integração no backend contra um Postgres real (sem mock do
  banco), incluindo duas compras simultâneas do último item, e testes do frontend para o
  carrinho, a persistência após recarregar e os preços.
- **Testes que falham quando devem**: parte dos testes do frontend (carrinho após
  recarregar, "−" que remove o item) foi conferida quebrando o código de propósito e
  vendo o teste falhar, para não ter teste que passa sempre.
- **Revisão das regras críticas linha a linha**: transação, `SELECT ... FOR UPDATE`,
  centavos inteiros e validação das fotos pelo conteúdo do arquivo.
- **Checklist antes de cada merge**: testes, lint, build e `docker compose up --build`
  com a tela respondendo.
- **Antes de publicar**: varredura do histórico em busca de chaves, `.env`, dependências
  ou arquivos enviados que não deveriam ir para o GitHub.
