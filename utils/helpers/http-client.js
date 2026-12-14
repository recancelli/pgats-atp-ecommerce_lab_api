// import http from 'k6/http';

// export function request(method, path, token, body) {
//   const headers = { 'Content-Type': 'application/json' };
//   if (token) headers.Authorization = `Bearer ${token}`;

//   const res = http.request(
//     method,
//     path,
//     body === undefined ? null : JSON.stringify(body),
//     { headers },
//   );
//   return res;
// }


import http from 'k6/http';
import { ENV } from '../config/env.js';
import { appErrorRate } from '../metrics/custom-metrics.js';

// Camada única de acesso HTTP: padroniza headers, tags e registro de erro de aplicação.
export function request(method, path, { endpoint, name, token, body } = {}) {
  const params = {
    headers: { 'Content-Type': 'application/json' },
    // "endpoint" alimenta os thresholds por endpoint; "name" evita explosão de séries
    // quando a URL tem id/querystring (ex.: /products/123 vira "GET /products/:id").
    tags: { endpoint, name: name || `${method} ${path}` },
  };
  if (token) params.headers.Authorization = `Bearer ${token}`;

  const res = http.request(method, `${ENV.BASE_URL}${path}`, body ? JSON.stringify(body) : null, params);

  // Erro da aplicação = HTTP 5xx. Respostas 4xx esperadas não entram aqui.
  appErrorRate.add(res.status >= 500, { endpoint });
  return res;
}