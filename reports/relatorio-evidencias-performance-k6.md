# Relatório de desempenho — API eCommerce

## Resumo

Durante os testes de carga com k6, foram observadas falhas acima do limite em `POST /orders` e `GET /orders`, além de duração média acima do limite em `GET /products` e `GET /search/products`.

O critério avaliado estabelece duração média de até **400 ms** e taxa de erros da aplicação de até **1%** por endpoint. As evidências abaixo foram transcritas dos resumos das execuções e também estão disponíveis nas capturas e nos dashboards.

## Resultados

### Modelo fechado — erros

| Endpoint | Erros observados | Limite | Resultado |
|---|---:|---:|---|
| `POST /orders` (`orders_created`) | **86,57%** (374 de 432) | ≤1% | Acima do limite; foram observadas respostas 503. |
| `GET /orders` (`orders_list`) | **8,62%** (5 de 58) | ≤1% | Acima do limite. |

A taxa global de erros da aplicação nesta execução foi **5,58%** (379 de 6.753). A falha mais expressiva foi na criação de pedidos.

### Modelo aberto — erros

| Endpoint | Erros observados | Limite | Resultado |
|---|---:|---:|---|
| `POST /orders` (`orders_created`) | **88,82%** (827 de 931) | ≤1% | Acima do limite; foram observadas respostas 503. |
| `GET /orders` (`orders_list`) | **52,88%** (55 de 104) | ≤1% | Acima do limite. |

A taxa global de erros da aplicação nesta execução foi **7,18%** (882 de 12.278). Em relação à execução fechada, a taxa de erros em `GET /orders` aumentou.

### Modelo aberto — duração média

| Endpoint | Duração média | p95 | Limite médio | Resultado |
|---|---:|---:|---:|---|
| `GET /products` (`products_list`) | **1,63 s** | 2,54 s | 400 ms | Acima do limite. |
| `GET /search/products` (`products_search`) | **1,69 s** | 2,05 s | 400 ms | Acima do limite. |

A duração média global das requests foi **398,12 ms**, abaixo do limite por pouco. A análise por endpoint, porém, evidencia que as duas rotas acima excederam o SLO: suas médias foram aproximadamente **4,1×** e **4,2×** o limite, respectivamente.

## Capturas das execuções

<p align="center">
  <img src="./img/r-close-error.png" alt="Resumo de erros do modelo fechado" width="900">
</p>
<p align="center"><em>Figura 1 — No modelo fechado, orders_created registra 86,57% de erros e orders_list, 8,62%.</em></p>

<p align="center">
  <img src="./img/r-open-error.png" alt="Resumo de erros do modelo aberto" width="900">
</p>
<p align="center"><em>Figura 2 — No modelo aberto, orders_created registra 88,82% de erros e orders_list, 52,88%.</em></p>

<p align="center">
  <img src="./img/r-open-duration.png" alt="Duração das requests no modelo aberto" width="900">
</p>
<p align="center"><em>Figura 3 — A média global fica em 398,12 ms, mas products_list e products_search excedem 400 ms.</em></p>

## Conclusão

Os resultados identificam **quatro endpoints** com desvios em relação aos limites definidos: dois com taxa de erros superior a 1% e dois com duração média superior a 400 ms. Portanto, as execuções apresentadas demonstram os endpoints que ultrapassaram o SLO.

## Artefatos e reprodução

Os dashboards HTML das execuções estão disponíveis junto deste relatório:

- [Dashboard do modelo fechado](./modelo-fechado.html)
![Dashboard do modelo fechado](./img/dashboard-close.png)
- [Dashboard do modelo aberto](./modelo-aberto.html)
![Dashboard do modelo aberto](./img/dashboard-open.png)

Para reproduzir, inicie a API com `npm start` e execute um modelo por vez:

```bash
npm run test:closed
npm run test:open
```

Repositório: https://github.com/recancelli/pgats-atp-ecommerce_lab_api
