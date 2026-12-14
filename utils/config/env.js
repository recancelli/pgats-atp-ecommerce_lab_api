const num = (value, fallback) => {
  if (value === undefined || value === '') return fallback;
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

export const ENV = {
  BASE_URL: (__ENV.BASE_URL || 'http://localhost:3000').replace(/\/+$/, ''),

  ADMIN_EMAIL: __ENV.ADMIN_EMAIL || 'admin@ecommerce.local',
  ADMIN_PASSWORD: __ENV.ADMIN_PASSWORD || '123456',
  USER_PASSWORD: __ENV.USER_PASSWORD || '123456',

  THINK_TIME_MIN: num(__ENV.THINK_TIME_MIN, 0.5),
  THINK_TIME_MAX: num(__ENV.THINK_TIME_MAX, 1.5),

  ADMIN_PRODUCT_EVERY: num(__ENV.ADMIN_PRODUCT_EVERY, 10), // a cada N iterações o admin cadastra um produto
};

export const SLO = {
  AVG_DURATION_MS: 400,
  ERROR_RATE: 0.01,
};
