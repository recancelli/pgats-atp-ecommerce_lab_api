import { scenario } from 'k6/execution';
import { ENV } from '../config/env.js';
import { thinkTime } from '../helpers/think-time.js';
import { checkoutFlowDuration, lastOrderTotal } from '../metrics/custom-metrics.js';
import { getProfile, login, register } from '../requests/auth.js';
import { buildNewProduct, randomItem } from '../helpers/data-generator.js';
import {
  createCategory,
  createProduct,
  getCategory,
  getProduct,
  getProducts,
  getStock,
  listCategories,
  searchProducts,
} from '../requests/catalog.js';
import { addToCart, getCart, updateCartItem } from '../requests/cart.js';
import { createOrder, getOrder, getOrders } from '../requests/orders.js';
import { SharedArray } from 'k6/data';

const PASSWORD = ENV.USER_PASSWORD
const PRODUCT_POOL_SIZE = 10;
const PRODUCT_STOCK = 10000;

export const searchTerms = new SharedArray('termos-de-busca', function () {
  return JSON.parse(open('../../data/search-terms.json'));
});

export function setupTest() {
  const runId = `${Date.now()}-${Math.floor(Math.random() * 1000000)}`;
  const categoryName = `k6-category-${runId}`;

  const adminToken = login(ENV.ADMIN_EMAIL, ENV.ADMIN_PASSWORD);
  if (!adminToken) {
    throw new Error('O login do admin não retornou um token.');
  }

  const categories = listCategories(adminToken);
  if (!Array.isArray(categories) || categories.length === 0) {
    throw new Error('Não foi possível consultar as categorias no setup.');
  }

  const category = createCategory(adminToken, { name: categoryName });
  if (!category) {
    throw new Error('A criação da categoria não retornou um id.');
  }

  const categoryDetail = getCategory(category.id, categoryName);
  if (!categoryDetail) {
    throw new Error('Não foi possível consultar a categoria criada.');
  }

  const products = [];
  for (let index = 0; index < PRODUCT_POOL_SIZE; index += 1) {
    const productName = `K6 Notebook ${runId}-${index + 1}`;
    const product = createProduct(adminToken, {
      name: productName,
      description: `Produto ${index + 1} criado para a execução k6 ${runId}`,
      categoryId: category.id,
      price: 99.9,
      stock: PRODUCT_STOCK,
    });
    if (!product) {
      throw new Error(`A criação do produto ${index + 1} não retornou os dados esperados.`);
    }
    products.push({ id: product.id, name: productName });
  }

  return {
    categoryId: category.id,
    categoryName,
    products,
    categories,
    adminToken,
  };
}

export function ecommerceFlow(data) {
  const userNumber = ((__VU - 1) % 99) + 1;
  const email = `cliente${__VU}_${__ITER}_${Date.now()}@ecommerce.local`;
  const iteration = scenario.iterationInTest;
  const product = data.products[(__VU - 1) % data.products.length];

  const searchTerm = searchTerms[Math.floor(Math.random() * searchTerms.length)];
  const guestSearchResults = searchProducts({ q: searchTerm, limit: 10, requireResults: true });
  thinkTime();
  if (!guestSearchResults.length) return;

  const registeredUser = register(`Cliente ${userNumber}`, email, PASSWORD);
  if (!registeredUser) return;
  thinkTime();

  const token = login(email, PASSWORD);
  if (!token) return;
  thinkTime();

  const profile = getProfile(token, email);
  if (!profile) return;
  thinkTime();

  const products = getProducts({
    page: 1,
    limit: 20,
    category: data.categoryName,
    expectedProductId: product.id,
  });
  if (!products.length) return;
  thinkTime();

  const searchResults = searchProducts({
    q: product.name,
    limit: 10,
    expectedProductId: product.id,
  });
  if (!searchResults.length) return;
  thinkTime();

  const productDetails = getProduct(product.id, product.name);
  thinkTime();
  if (!productDetails) return;

  const stockDetails = getStock(product.id, 1);
  thinkTime();
  if (!stockDetails) return;
  const stock = stockDetails.stock;

  // Measure request time from the initial cart read through order submission, excluding think time.
  let checkoutRequestDurationMs = 0;
  let requestStartedAt = Date.now();
  const cartRes = getCart(token);
  checkoutRequestDurationMs += Date.now() - requestStartedAt;
  thinkTime();
  if (!cartRes) {
    checkoutFlowDuration.add(checkoutRequestDurationMs);
    return;
  }

  requestStartedAt = Date.now();
  const addedToCart = addToCart(token, product.id, 1);
  checkoutRequestDurationMs += Date.now() - requestStartedAt;
  if (!addedToCart) {
    checkoutFlowDuration.add(checkoutRequestDurationMs);
    return;
  }
  thinkTime();

  const quantity = stock > 1 ? 2 : 1;
  requestStartedAt = Date.now();
  const updatedCart = updateCartItem(token, product.id, quantity);
  checkoutRequestDurationMs += Date.now() - requestStartedAt;
  if (!updatedCart) {
    checkoutFlowDuration.add(checkoutRequestDurationMs);
    return;
  }
  thinkTime();

  requestStartedAt = Date.now();
  const updatedCartItems = getCart(token, { productId: product.id, quantity });
  checkoutRequestDurationMs += Date.now() - requestStartedAt;
  thinkTime();
  if (!updatedCartItems) {
    checkoutFlowDuration.add(checkoutRequestDurationMs);
    return;
  }

  requestStartedAt = Date.now();
  const order = createOrder(token);
  checkoutRequestDurationMs += Date.now() - requestStartedAt;
  checkoutFlowDuration.add(checkoutRequestDurationMs);
  if (!order) return;
  lastOrderTotal.add(order.total);
  thinkTime();

  const orderId = order.id;

  const orders = getOrders(token, orderId);
  thinkTime();
  if (!orders) return;

  const orderDetail = getOrder(token, orderId);
  if (!orderDetail) return;

  if (iteration % ENV.ADMIN_PRODUCT_EVERY === 3 && data.categories.length) {
    const createdProduct = createProduct(data.adminToken, buildNewProduct(randomItem(data.categories).id));
    if (createdProduct && createdProduct.id !== undefined) getProduct(createdProduct.id);
  }

  thinkTime();
}
