import { ENV } from '../config/env.js';

const FIRST_NAMES = ['Ana', 'Bruno', 'Carla', 'Diego', 'Elisa', 'Felipe', 'Gabi', 'Heitor', 'Isabela', 'João'];
const LAST_NAMES = ['Silva', 'Souza', 'Lima', 'Costa', 'Pereira', 'Almeida', 'Rocha', 'Barros', 'Dias', 'Nunes'];

export const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
export const randomItem = (list) => list[randomInt(0, list.length - 1)];

// Sufixo único: timestamp + VU + iteração + aleatório.
// Garante que dois VUs (ou duas execuções do teste) nunca gerem o mesmo valor.
export function uniqueSuffix() {
  return [Date.now().toString(36), __VU, __ITER, Math.random().toString(36).slice(2, 8)].join('-');
}

// Cliente novo: o e-mail precisa ser único (a API responde 409 se repetir).
export function buildNewUser() {
  const suffix = uniqueSuffix();
  return {
    name: `${randomItem(FIRST_NAMES)} ${randomItem(LAST_NAMES)} ${suffix}`,
    email: `qa.${suffix}@perf.local`.toLowerCase(),
    password: ENV.NEW_USER_PASSWORD,
  };
}

// Produto novo com nome único.
export function buildNewProduct(categoryId) {
  const suffix = uniqueSuffix();
  return {
    name: `Produto Perf ${suffix}`,
    description: `Produto criado pelo teste de performance (${suffix})`,
    categoryId,
    price: Number((randomInt(1000, 500000) / 100).toFixed(2)),
    stock: randomInt(50, 500),
  };
}
