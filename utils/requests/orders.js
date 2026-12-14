import { check } from 'k6';
import { request } from '../helpers/http-client.js';
import { ordersCreated } from '../metrics/custom-metrics.js';

export function createOrder(token) {
  const res = request('POST', '/orders', { endpoint: 'orders_created', token });
  const body = res.json();
  const ok = check(res, {
    'create order: status 201': (r) => r.status === 201,
    'create order: retornou identificador': (r) => body && body.id !== undefined && body.id !== null,
  });
  if (ok) { ordersCreated.add(1); }
  return ok ? body : null;
}

export function getOrders(token) {
  const res = request('GET', '/orders', { endpoint: 'orders_list', token });
  const body = res.json();
  const ok = check(res, {
    'get orders: status 200': (r) => r.status === 200
  });
  return ok ? body : null;
}

export function getOrder(token, id) {
  const res = request('GET', `/orders/${id}`, { endpoint: 'order_detail', name: 'GET /orders/:id', token });
  const body = res.json();
  const ok = check(res, {
    'get order: status 200': (r) => r.status === 200
  });
  return ok ? body : null;
}

export function updateOrderStatus(token, id, status) {
  const res = request('PATCH', `/orders/${id}/status`, {
    endpoint: 'order_status_update',
    name: 'PATCH /orders/:id/status',
    token,
    body: { status },
  });
  const body = res.json();
  const ok = check(res, {
    'update order status: status 200': (r) => r.status === 200
  });
  return ok ? body : null;
}
