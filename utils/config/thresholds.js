import { SLO } from './env.js';

export const ENDPOINTS = [
  'auth_register',
  'auth_login',
  'auth_me',
  'categories_list',
  'category_create',
  'category_get',
  'products_list',
  'product_get',
  'product_stock_get',
  'product_create',
  'product_update',
  'product_delete',
  'products_search',
  'cart_get',
  'cart_clear',
  'cart_add',
  'cart_update',
  'cart_remove',
  'orders_created',
  'orders_list',
  'order_detail',
  'order_status_update',
];

export function buildThresholds() {
  const thresholds = {
    http_req_duration: [`avg<${SLO.AVG_DURATION_MS}`],
    http_req_failed: [`rate<${SLO.ERROR_RATE}`],
    app_error_rate: [`rate<${SLO.ERROR_RATE}`], 
    checks: ['rate>0.99'],

    login_duration: ['p(95)<500'],
    checkout_flow_duration: ['p(95)<1000'],
    orders_created: ['count>0'],
    users_registered: ['count>0'],
  };

  for (const endpoint of ENDPOINTS) {
    thresholds[`http_req_duration{endpoint:${endpoint}}`] = [`avg<${SLO.AVG_DURATION_MS}`];
    thresholds[`app_error_rate{endpoint:${endpoint}}`] = [`rate<${SLO.ERROR_RATE}`];
  }
  return thresholds;
}
