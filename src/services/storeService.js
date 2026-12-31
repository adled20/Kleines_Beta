import {
  doc,
  setDoc,
  deleteDoc,
  collection,
  getDocs
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { db } from './firebaseConfig.js';

const KEYS = {
  items: 'kleines_items',
  debtors: 'kleines_debtors',
  sales: 'kleines_sales',
  locations: 'kleines_locations'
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

export const saveLocations = (locations) => {
  localStorage.setItem(KEYS.locations, JSON.stringify(locations));
  const list = locations.map((loc) =>
    typeof loc === 'string' ? { id: loc, name: loc } : loc
  );
  syncCollection('locations', list);
};

// --- Eliminar un producto de Firestore ---
export async function deleteItemFromCloud(itemId) {
  try {
    await deleteDoc(doc(db, 'items', String(itemId)));
  } catch (err) {
    console.warn(`No se pudo eliminar "${itemId}" de Firestore:`, err.message);
  }
}

// --- Eliminar una ubicación de Firestore ---
export async function deleteLocationFromCloud(locName) {
  try {
    await deleteDoc(doc(db, 'locations', String(locName)));
  } catch (err) {
    console.warn(`No se pudo eliminar la ubicación "${locName}" de Firestore:`, err.message);
  }
}

// --- Eliminar un fiador de Firestore ---
export async function deleteDebtorFromCloud(debtorId) {
  try {
    await deleteDoc(doc(db, 'debtors', String(debtorId)));
  } catch (err) {
    console.warn(`No se pudo eliminar el fiador "${debtorId}" de Firestore:`, err.message);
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
export async function loadFromCloud(
  fallback = { items: [], debtors: [], sales: [], locations: [] }
) {
  const result = { ...fallback };
  try {
    for (const key of ['items', 'debtors', 'sales', 'locations']) {
      const snap = await getDocs(collection(db, key));
      if (!snap.empty) {
        const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        if (key === 'locations') {
          result[key] = docs.map((d) => d.name || d.id);
          localStorage.setItem(KEYS[key], JSON.stringify(result[key]));
        } else {
          result[key] = docs;
          localStorage.setItem(KEYS[key], JSON.stringify(docs));
        }
      } else if (fallback[key]?.length) {
        const list =
          key === 'locations'
            ? fallback[key].map((loc) =>
                typeof loc === 'string' ? { id: loc, name: loc } : loc
              )
            : fallback[key];
        await syncCollection(key, list);
      }
    }
  } catch (err) {
    console.warn('Cargando desde localStorage (sin conexión a Firestore):', err.message);
  }
  return result;
}
