import {
  doc,
  setDoc,
  getDoc,
  deleteDoc,
  collection,
  getDocs
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { db } from './firebaseConfig.js';

const KEYS = {
  items: 'kleines_items',
  debtors: 'kleines_debtors',
  sales: 'kleines_sales'
};

// --- Guardado local inmediato (offline-first) ---
export const saveItems = (items) => {
  localStorage.setItem(KEYS.items, JSON.stringify(items));
  syncCollection('items', items);
};

export const saveDebtors = (debtors) => {
  localStorage.setItem(KEYS.debtors, JSON.stringify(debtors));
  syncCollection('debtors', debtors);
};

export const saveSales = (sales) => {
  localStorage.setItem(KEYS.sales, JSON.stringify(sales));
  syncCollection('sales', sales);
};

// --- Eliminar un producto de Firestore ---
export async function deleteItemFromCloud(itemId) {
  try {
    await deleteDoc(doc(db, 'items', String(itemId)));
  } catch (err) {
    console.warn(`No se pudo eliminar "${itemId}" de Firestore:`, err.message);
  }
}

// --- Sincronización en segundo plano hacia Firestore ---
async function syncCollection(name, list) {
  try {
    await Promise.all(
      list.map((entry) =>
        setDoc(doc(db, name, String(entry.id)), entry, { merge: true })
      )
    );
  } catch (err) {
    console.warn(`No se pudo sincronizar "${name}" con Firestore (se mantiene en local):`, err.message);
  }
}

// --- Cargar desde Firestore (si hay internet) ---
export async function loadFromCloud(fallback = { items: [], debtors: [], sales: [] }) {
  const result = { ...fallback };
  try {
    for (const key of ['items', 'debtors', 'sales']) {
      const snap = await getDocs(collection(db, key));
      if (!snap.empty) {
        const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        result[key] = docs;
        localStorage.setItem(KEYS[key], JSON.stringify(docs));
      } else if (fallback[key]?.length) {
        // Si Firestore está vacío la primera vez, sube los datos locales (seedData)
        await syncCollection(key, fallback[key]);
      }
    }
  } catch (err) {
    console.warn('Cargando desde localStorage (sin conexión a Firestore):', err.message);
  }
  return result;
}
