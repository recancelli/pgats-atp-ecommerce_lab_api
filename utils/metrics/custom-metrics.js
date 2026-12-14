import { Counter, Gauge, Rate, Trend } from 'k6/metrics';

export const loginDuration = new Trend('login_duration', true);
export const checkoutFlowDuration = new Trend('checkout_flow_duration', true);

// Counter: contadores acumulados.
export const ordersCreated = new Counter('orders_created');
export const usersRegistered = new Counter('users_registered');

// Rate: percentual de ocorrências (aqui: % de respostas HTTP 5xx).
export const appErrorRate = new Rate('app_error_rate');

// Gauge: último valor observado.
export const lastOrderTotal = new Gauge('last_order_total');
