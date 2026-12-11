# CLAUDE.md

Guia para agentes (e pessoas) que trabalham neste repositório: um mercado online
mínimo (lista de produtos, carrinho, finalização de compra e histórico) feito para
o teste técnico de estágio da Remopt.

## Layout

```
.
├── CLAUDE.md               # este arquivo
├── README.md               # como rodar, rotas da API, decisões
├── docker-compose.yml      # sobe db + backend + frontend (e testes via profile)
├── docs/                 # imagens do README (capa)
├── db/
│   └── init/               # scripts executados pelo Postgres na 1ª subida (cria o banco de testes)
├── backend/                # API: Node.js + TypeScript + Express + Sequelize (PostgreSQL)
│   ├── src/
│   │   ├── app.ts          # monta o Express (rotas, CORS, tratamento de erros) sem dar listen
│   │   ├── server.ts       # roda migrações/seed e dá listen
│   │   ├── config/         # leitura de variáveis de ambiente
│   │   ├── db/             # conexão Sequelize, migrações (Umzug) e seed
│   │   ├── models/         # Product, Order, OrderItem
│   │   ├── routes/         # definição das rotas HTTP
│   │   ├── services/       # regras de negócio (ex.: criação de pedido em transação)
│   │   ├── validation/     # validação do corpo das requisições
│   │   ├── uploads/        # recebimento e gravação das fotos enviadas pela tela de admin
│   │   └── errors/         # erros de domínio e middleware de erro
│   ├── public/images/      # fotos dos produtos de exemplo (servidas em /images)
│   └── tests/              # testes de integração (Jest + Supertest) contra Postgres real
└── frontend/               # Tela: Next.js (App Router) + React + TypeScript + MUI + Redux Toolkit
    └── src/
        ├── app/            # páginas: / (produtos + carrinho), /orders (histórico) e /admin
        ├── components/     # componentes de UI
        ├── store/          # Redux Toolkit (carrinho, salvo no localStorage, e interface)
        └── lib/            # cliente da API, dinheiro em centavos e tema visual
                            # testes do frontend (Vitest) ficam ao lado do código: *.test.ts(x)
```

## Como trabalhar no diretório

- A stack é fixa (definida pelo enunciado): Node.js + TypeScript + Express + Sequelize +
  PostgreSQL no backend; Next.js + React + TypeScript + MUI no frontend; Docker Compose.
- O projeto inteiro precisa subir com **um único comando** na raiz: `docker compose up --build`.
  Nada pode depender de ferramentas instaladas fora do Docker.
- Portas: frontend `http://localhost:3000`, API `http://localhost:4000`, Postgres exposto
  no host em `localhost:5433` (a 5432 costuma estar ocupada).
- Dinheiro é sempre **inteiro em centavos** (`priceCents`, `totalCents`...). Nunca use
  `float` para valores monetários. A formatação para R$ acontece só no frontend.
- Preço e total são calculados **no backend**; o frontend nunca envia preço.
- A criação de pedido é **tudo ou nada**: uma transação, com `SELECT ... FOR UPDATE` nos
  produtos (em ordem de id, para evitar deadlock) e `CHECK (stock >= 0)` no banco.
- Tabelas são criadas por migrações (Umzug) na subida do backend; o seed só insere
  produtos se a tabela estiver vazia.
- Fotos enviadas pela tela de admin ficam no volume `uploads-data` (fora do Git); as
  fotos dos produtos de exemplo ficam em `backend/public/images`.
- Mudou um contrato da API? Atualize a seção "Rotas da API" do README no mesmo fluxo.
- Mensagens de erro e textos de tela em português; código (nomes de variáveis, funções,
  arquivos) em inglês.
- Para desenvolver fora do Docker: `npm install` dentro de `backend/` ou `frontend/` e use
  os scripts do `package.json` de cada um.

## Testes

- Os testes obrigatórios ficam no backend (`backend/tests/`) e rodam contra um Postgres
  real (banco `market_test`), nunca com mocks do banco.
- Cenários mínimos que **sempre** devem passar:
  1. compra com sucesso, que diminui o estoque;
  2. compra recusada por falta de estoque, que não altera nada no banco;
  3. compra com dados inválidos (carrinho vazio, quantidade zero/negativa, produto inexistente).
- Rodar via Docker (forma recomendada):
  ```bash
  docker compose --profile test run --rm backend-test
  ```
- Rodar localmente (com o banco do compose de pé em `localhost:5433`):
  ```bash
  cd backend && npm test
  ```
- Frontend: testes com Vitest + Testing Library, ao lado do código (`*.test.ts(x)` em
  `frontend/src/`), sem chamar a API: carrinho, persistência no `localStorage`, preços e
  componentes do carrinho. Rodar via Docker:
  ```bash
  docker compose --profile test run --rm frontend-test
  ```
  ou localmente com `cd frontend && npm test`. `npm run lint && npm run build` também
  precisa passar.
- Nenhum fluxo é considerado pronto, nem mergeado, com teste falhando.

## Commits

- **Não** adicionar Claude (nem qualquer IA) como co-autor: nada de linhas
  `Co-Authored-By` nas mensagens de commit nem "Generated with" em PRs.
- Commits pequenos, cada um com uma única intenção, seguindo Conventional Commits
  com estes tipos apenas:
  - `feat`: nova funcionalidade
  - `fix`: correção de bug
  - `refactor`: mudança de código sem alterar comportamento
  - `style`: formatação, sem mudança de lógica
  - `test`: criação ou ajuste de testes
  - `docs`: documentação (README, CLAUDE.md, comentários)
  - `chore`: configuração, dependências, Docker, scripts
- Formato: `tipo(escopo opcional): descrição curta no imperativo`, em português.
  Ex.: `feat(backend): cria rota POST /orders com transação`.
- Nunca um commit com "tudo"; o histórico deve mostrar a evolução do trabalho.

## Git

- Branch principal: `main`. Não se commita direto nela, exceto o commit inicial.
- Cada fluxo de trabalho tem a sua própria branch, nomeada pelo tipo:
  `docs/...`, `feat/backend-...`, `feat/frontend-...`, `chore/docker`, `fix/...`, etc.
- Ao terminar o fluxo, o trabalho é revisado (código lido, testes passando, `docker compose
  up --build` funcionando quando aplicável) e só então a branch é mergeada em `main`
  com `git merge --no-ff`, preservando o histórico de commits pequenos.
- Não usar `git push --force`, `git reset --hard` nem reescrever histórico já mergeado.
- Não commitar `node_modules/`, `.next/`, `dist/`, `.env` ou arquivos com segredos.
