import { check } from 'k6';
import { request } from '../helpers/http-client.js';

export function getCart(token, ) {
  const res = request('GET', '/cart', { endpoint: 'cart_get', token });
  const body = res.json();
  const ok = check(res, {
    'get cart: status 200': (r) => r.status === 200
  });
  return ok ? body.items : null;
}

export function clearCart(token) {
  const res = request('DELETE', '/cart', { endpoint: 'cart_clear', token });
  check(res, { 'clear cart: status 204': (r) => r.status === 204 });
  return res;
}

export function addToCart(token, productId, quantity) {
  const res = request('POST', '/cart/items', {
    endpoint: 'cart_add',
    name: 'POST /cart/items',
    token,
    body: { productId, quantity },
  });
  return check(res, { 'add to cart: status 201': (r) => r.status === 201 });
}

export function updateCartItem(token, productId, quantity) {
  const res = request('PATCH', `/cart/items/${productId}`, {
    endpoint: 'cart_update',
    name: 'PATCH /cart/items/:productId',
    token,
    body: { quantity },
  });
  return check(res, { 'update cart item: status 200': (r) => r.status === 200 });
}

export function removeCartItem(token, productId) {
  const res = request('DELETE', `/cart/items/${productId}`, {
    endpoint: 'cart_remove',
    name: 'DELETE /cart/items/:productId',
    token,
  });
  return check(res, { 'remove cart item: status 204': (r) => r.status === 204 });
}
