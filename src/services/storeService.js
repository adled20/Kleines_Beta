import { SEED_ITEMS, SEED_DEBTORS } from '../data/seedData.js';

const KEYS = {
  user: 'kleines_beta_user',
  items: 'kleines_beta_items',
  debtors: 'kleines_beta_debtors',
  sales: 'kleines_beta_sales'
};

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function loadStoreData() {
  const items = readJSON(KEYS.items, null) || [...SEED_ITEMS];
  const debtors = readJSON(KEYS.debtors, null) || [...SEED_DEBTORS];
  const sales = readJSON(KEYS.sales, []);
  const user = readJSON(KEYS.user, null);

  if (!localStorage.getItem(KEYS.items)) {
    localStorage.setItem(KEYS.items, JSON.stringify(items));
  }
  if (!localStorage.getItem(KEYS.debtors)) {
    localStorage.setItem(KEYS.debtors, JSON.stringify(debtors));
  }

  return { user, items, debtors, sales };
}

export function saveUser(user) {
  if (user) localStorage.setItem(KEYS.user, JSON.stringify(user));
  else localStorage.removeItem(KEYS.user);
}

export function saveItems(items) {
  localStorage.setItem(KEYS.items, JSON.stringify(items));
}

export function saveDebtors(debtors) {
  localStorage.setItem(KEYS.debtors, JSON.stringify(debtors));
}

export function saveSales(sales) {
  localStorage.setItem(KEYS.sales, JSON.stringify(sales));
}
