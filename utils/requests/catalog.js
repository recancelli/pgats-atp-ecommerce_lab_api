import { check } from 'k6';
import { request } from '../helpers/http-client.js';

export function getProducts({ page = 1, limit = 20, category } = {}) {
    let path = `/products?page=${page}&limit=${limit}`;
    if (category) path += `&category=${encodeURIComponent(category)}`;

    const res = request('GET', path, { endpoint: 'products_list' });
    const body = res.json();
    const ok = check(res, {
        'products: status 200': (r) => r.status === 200
    });
    return ok ? body.items : [];
}

export function getProduct(id) {
    const res = request('GET', `/products/${id}`, { endpoint: 'product_get' });
    const body = res.json();
    const ok =check(res, {
        'product: status 200': (r) => r.status === 200,
        'product: retornou dados': () => !!body,
    });
    return ok ? body : null;
}

export function createProduct(token, product) {
    const res = request('POST', '/products', { endpoint: 'product_create', token, body: product });
    const body = res.json();
    const ok = check(res, {
        'create product: status 201': (r) => r.status === 201,
        'create product: retornou dados': () => !!body,
    });
    return ok ? body : null;
}

export function updateProduct(token, id, product) {
    const res = request('PATCH', `/products/${id}`, { endpoint: 'product_update', token, body: product });
    const body = res.json();
    const ok = check(res, {
        'update product: status 200': (r) => r.status === 200,
        'update product: retornou dados': () => !!body,
    });
    return ok ? body : null;
}

export function deleteProduct(token, id) {
    const res = request('DELETE', `/products/${id}`, { endpoint: 'product_delete', token });
    const ok = check(res, {
        'delete product: status 200': (r) => r.status === 200,
    });
    return ok ? res : null;
}

export function getStock(id) {
    const res = request('GET', `/products/${id}/stock`, { endpoint: 'product_stock_get', });
    const body = res.json();
    const ok = check(res, {
        'product stock: status 200': (r) => r.status === 200,
        'product stock: retornou dados': () => !!body,
    });
    return ok ? body : null;
}

export function searchProducts({ q, limit = 20 } = {}) {
    const path = `/search/products?q=${encodeURIComponent(q)}&limit=${limit}`;
    const res = request('GET', path, { endpoint: 'products_search' });
    const body = res.json();
    const ok = check(res, {
        'search products: status 200': (r) => r.status === 200,
        'search products: retornou lista': () => !!body && Array.isArray(body.items),
    });
    return ok ? body.items : [];
}




export function listCategories(token) {
    const res = request('GET', '/categories', { endpoint: 'categories_list', token });
    const body = res.json();
    const ok = check(res, {
        'list categories: status 200': (r) => r.status === 200,
        'list categories: retornou lista': () => !!body && Array.isArray(body.items),
    });
    return ok ? body.items : [];
}

export function createCategory(token, category) {
    const res = request('POST', '/categories', { endpoint: 'category_create', token, body: category });
    const body = res.json();
    const ok = check(res, {
        'create category: status 201': (r) => r.status === 201,
        'create category: retornou categoria esperada': () => !!body && body.name === category.name,
    });
    return ok ? body : null;
}

export function getCategory(id) {
    const res = request('GET', `/categories/${id}`, { endpoint: 'category_get' });
    const body = res.json();
    const ok = check(res, {
        'get category: status 200': (r) => r.status === 200
    });
    return ok ? body : null;
}



