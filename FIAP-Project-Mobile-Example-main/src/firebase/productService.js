import { push, ref, set, get, remove, update } from 'firebase/database';
import { db, hasFirebaseConfig } from './config';

const STORAGE_KEY = 'fiap_products_v2';
let memoryProducts = [];

function canUseLocalStorage() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function readLocalProducts() {
  if (!canUseLocalStorage()) {
    return memoryProducts;
  }

  const saved = window.localStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : [];
}

function saveLocalProducts(products) {
  memoryProducts = products;

  if (canUseLocalStorage()) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  }
}

function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export async function createProduct(product) {
  if (hasFirebaseConfig && db) {
    const productsRef = ref(db, 'products');
    const newProductRef = push(productsRef);
    await set(newProductRef, product);
    return newProductRef.key;
  }

  const products = readLocalProducts();
  const newProduct = { id: generateId(), ...product };
  saveLocalProducts([newProduct, ...products]);
  return newProduct.id;
}

export async function getProducts() {
  if (hasFirebaseConfig && db) {
    const productsRef = ref(db, 'products');
    const snapshot = await get(productsRef);

    if (!snapshot.exists()) {
      return [];
    }

    const data = snapshot.val();
    return Object.keys(data).map((key) => ({ id: key, ...data[key] }));
  }

  return readLocalProducts();
}

export async function deleteProduct(productId) {
  if (hasFirebaseConfig && db) {
    const productRef = ref(db, `products/${productId}`);
    await remove(productRef);
    return;
  }

  const products = readLocalProducts().filter((product) => product.id !== productId);
  saveLocalProducts(products);
}

export async function updateProduct(productId, product) {
  if (hasFirebaseConfig && db) {
    const productRef = ref(db, `products/${productId}`);
    await update(productRef, product);
    return;
  }

  const products = readLocalProducts().map((item) =>
    item.id === productId ? { ...item, ...product, id: productId } : item
  );
  saveLocalProducts(products);
}
