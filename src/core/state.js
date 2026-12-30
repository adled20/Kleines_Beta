const listeners = new Set();

export const state = {
  user: null,             // { name, email } o null si está en pantalla de Auth
  authScreen: 'welcome',  // 'welcome' | 'login' | 'register'
  activeView: 'pos',      // 'pos' | 'locations' | 'debtors' | 'cash' | 'orders'
  items: [],
  cart: [],               // [{ id, name, price, qty }]
  x10Mode: false,
  debtors: [],
  sales: [],              // [{ id, method, total, items, debtorName, evidence, createdAt }]
  searchQuery: '',
  locationTab: 'search',  // 'search' | 'orange' | 'black' | 'gavetas'
  isOnline: navigator.onLine
};

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function notify() {
  listeners.forEach((fn) => fn(state));
}

export function updateState(partial) {
  Object.assign(state, partial);
  notify();
}
