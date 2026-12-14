# E-commerce Performance Lab API

API REST local para aulas de testes de performance com k6 e JMeter. A aplicação usa Node.js, Express e armazenamento exclusivamente em memória; não depende de banco de dados nem de serviços externos. Oferece cadastro/autenticação, catálogo e busca de produtos, carrinho e pedidos. Os dados iniciais são criados novamente a cada inicialização.

## Requisitos e instalação

- Node.js 18 ou superior e npm.
- k6 instalado e disponível no `PATH` para executar os testes de performance.

Na pasta do projeto:

```bash
npm install
npm start
```

O serviço inicia em `http://localhost:3000`. Para desenvolvimento com reinício automático: `npm run dev`.

## Usuário de demonstração e autenticação

Credenciais padrão do administrador: `admin@ecommerce.local` / `123456`. A API também inicia com usuários `cliente1@ecommerce.local` até `cliente99@ecommerce.local`, todos com senha `123456`.

No cadastro (`POST /auth/register`), `name`, `email` e `password` são obrigatórios; a senha deve ter pelo menos 6 caracteres e o e-mail não pode estar cadastrado. O teste k6 cria usuários com e-mails únicos.

```bash
curl -X POST http://localhost:3000/auth/login -H "Content-Type: application/json" -d '{"email":"admin@ecommerce.local","password":"123456"}'
```

A resposta inclui `token` e `user`. Envie o token nas rotas protegidas usando `Authorization: Bearer <token>`. Também é possível criar uma conta com `POST /auth/register`.

## Endpoints

| Método | Rota | Acesso |
|---|---|---|
| GET | `/status` | Público |
| POST | `/auth/register` | Público |
| POST | `/auth/login` | Público |
| GET | `/auth/me` | JWT |
| GET, POST | `/categories` | POST exige JWT |
| GET | `/categories/:id` | Público |
| GET, POST | `/products` | POST exige JWT |
| GET, PATCH, DELETE | `/products/:id` | PATCH/DELETE exigem JWT |
| GET | `/products/:id/stock` | Público |
| GET | `/search/products` | Público |
| GET, DELETE | `/cart` | JWT |
| POST | `/cart/items` | JWT |
| PATCH, DELETE | `/cart/items/:productId` | JWT |
| GET, POST | `/orders` | JWT |
| GET | `/orders/:id` | JWT |
| PATCH | `/orders/:id/status` | JWT |
| GET, PATCH | `/users/me` | JWT |

As listas de produtos aceitam `category`, `minPrice`, `maxPrice`, `search`, `page` e `limit`. A busca aceita `q`, `category`, `minPrice`, `maxPrice`, `page` e `limit`. `GET /orders` aceita filtro `status`.

## Exemplos

```bash
curl 'http://localhost:3000/products?category=Computers&minPrice=500&maxPrice=5000&page=1&limit=10'
curl 'http://localhost:3000/search/products?q=notebook&category=Computers&minPrice=1000&maxPrice=5000'
curl http://localhost:3000/status
curl http://localhost:3000/cart -H 'Authorization: Bearer SEU_TOKEN'
curl -X POST http://localhost:3000/cart/items -H 'Authorization: Bearer SEU_TOKEN' -H 'Content-Type: application/json' -d '{"productId":10,"quantity":2}'
curl -X POST http://localhost:3000/orders -H 'Authorization: Bearer SEU_TOKEN'
```

Exemplo de resposta paginada: `{"items":[{"id":1,"name":"Notebook Pro 15 1","categoryId":1,"price":49.9,"stock":20,"createdAt":"..."}],"page":1,"limit":10,"total":100,"totalPages":10}`. Um pedido contém `id`, `userId`, `items`, `total`, `status` e `createdAt`.

## Swagger / OpenAPI

Abra [http://localhost:3000/api-docs](http://localhost:3000/api-docs). A especificação JSON fica em `/api-docs/openapi.json`. No Swagger UI, use **Authorize** e informe o JWT para explorar rotas protegidas.

## Testes automatizados

```bash
npm test
```

Os testes usam Jest e Supertest e executam localmente sem serviços externos.

## Testes de performance com k6

Deixe a API em execução com `npm start` em um terminal. Em outro terminal, execute **um modelo por vez**:

```bash
npm run test:closed
npm run test:open
```

Os scripts exportam os dashboards em `reports/modelo-fechado.html` e `reports/modelo-aberto.html`. Os testes usam os valores padrão abaixo; as variáveis podem ser informadas ao executar o k6 diretamente com `-e NOME=valor`.

| Variável | Padrão | Uso |
|---|---|---|
| `BASE_URL` | `http://localhost:3000` | URL da API |
| `ADMIN_EMAIL` | `admin@ecommerce.local` | Usuário administrador do `setup` |
| `ADMIN_PASSWORD` | `123456` | Senha do administrador |
| `USER_PASSWORD` | `123456` | Senha dos usuários criados pelo fluxo |
| `THINK_TIME_MIN` | `0.5` | Think time mínimo, em segundos |
| `THINK_TIME_MAX` | `1.5` | Think time máximo, em segundos |
| `ADMIN_PRODUCT_EVERY` | `10` | Intervalo configurado para criação de produto pelo fluxo |

Os cenários têm valores fixos em `utils/scenarios/`; rampas, VUs e taxa não são controlados por variáveis de ambiente.

## Conceitos de performance no código

| Conceito | Aplicação |
|---|---|
| **Ramp-up e ramp-down (stages)** | `utils/scenarios/closed-model.js` usa `ramping-vus`: sobe de 0 para 25 VUs em 30 s, depois para 50 em 30 s, mantém 50 por 1 min e reduz para 0 em 30 s. No modelo aberto, `utils/scenarios/open-model.js` usa `ramping-arrival-rate`: sobe de 1 para 5 e depois 10 iterações/s, mantém 10 por 1 min e reduz para 0 em 30 s. |
| **Think time (`sleep`)** | `utils/helpers/think-time.js` chama `sleep()` com valor aleatório entre `THINK_TIME_MIN` e `THINK_TIME_MAX`; o fluxo chama `thinkTime()` entre etapas. |
| **Checks** | Os módulos em `utils/requests/` usam `check()` para validar status HTTP e, em alguns casos, dados básicos da resposta. `utils/flow/ecommerce-flow.js` orquestra as chamadas e interrompe a iteração quando um helper retorna falha ou dados vazios. |
| **Thresholds** | `utils/config/thresholds.js` exige duração média <400 ms, falhas HTTP e erros da aplicação <1%, checks >99%, `login_duration` p95 <500 ms, `checkout_flow_duration` p95 <1000 ms, e ao menos um cadastro e pedido. `tests/open-model.js` também exige `dropped_iterations` igual a zero. |
| **Geração dinâmica de dados únicos** | `utils/flow/ecommerce-flow.js` cria e-mail com VU, iteração e horário. `setupTest()` cria uma categoria e dez produtos com nomes exclusivos por execução. |
| **Reaproveitamento de dados entre requests** | `setupTest()` reutiliza o token admin para preparar dados. No fluxo, o token do login é usado nas requests autenticadas; IDs dos produtos e do pedido são reutilizados nas consultas seguintes. |
| **Variáveis de ambiente** | `utils/config/env.js` centraliza URL, credenciais, think time e intervalo de criação de produtos. Os valores dos cenários são fixos nos módulos de `utils/scenarios/`. |
| **Massa externa com `SharedArray`** | `utils/flow/ecommerce-flow.js` carrega `data/search-terms.json` em um `SharedArray` e usa os termos na busca anônima. |
| **Função `setup`** | `tests/closed-model.js` e `tests/open-model.js` exportam `setup()`, que chama `setupTest()` uma vez antes das iterações. O setup autentica o admin e cria categoria e produtos para o teste. |
| **Métricas customizadas** | `utils/metrics/custom-metrics.js` declara Trends para duração de login/checkout, Counters para cadastros/pedidos, uma Rate de erros 5xx e um Gauge do total do pedido. `checkout_flow_duration` soma as requests entre a leitura do carrinho e o envio do pedido, sem incluir think time. Os helpers registram cadastros e pedidos após checks bem-sucedidos. |
| **Modelo fechado** | `tests/closed-model.js` executa `ecommerceFlow` com cenário `ramping-vus`, baseado em VUs simultâneos. |
| **Modelo aberto** | `tests/open-model.js` executa o mesmo fluxo com `ramping-arrival-rate`, usando 50 VUs pré-alocados e limite máximo atual de 300 VUs. A taxa é de **iterações por segundo**, não de requests HTTP por segundo. |
| **Modularização** | `utils/requests/` separa requests por domínio; `utils/helpers/`, `utils/config/`, `utils/metrics/` e `utils/scenarios/` isolam utilitários, configuração, métricas e carga. `utils/flow/ecommerce-flow.js` compõe a jornada reutilizada pelos dois entrypoints. |

Os entrypoints chamam a mesma jornada completa de e-commerce. A API pode introduzir latência ou erros conforme a taxa global de requests; por isso, thresholds podem falhar quando o teste ultrapassa os limites de carga programados em `src/utils/performance.js`.

## Relatórios

Os artefatos das execuções e as evidências visuais ficam na pasta [`reports/`](./reports/):

- [Relatório de evidências k6](./reports/relatorio-evidencias-performance-k6.md): resultados observados, comparação com os SLOs e comentários sobre as execuções.
- [Dashboard do modelo fechado](./reports/modelo-fechado.html).
- [Dashboard do modelo aberto](./reports/modelo-aberto.html).
- Capturas usadas no relatório ficam em [`reports/img/`](./reports/img/).

Os dashboards e o relatório registram execuções específicas. Seus resultados podem refletir uma configuração anterior dos cenários; para reproduzir, consulte os valores atuais em `utils/scenarios/` e rode novamente os comandos k6.
