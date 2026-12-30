import { state, subscribe, updateState } from './core/state.js';
import { renderApp } from './core/router.js';
import { renderNavbar } from './components/navbar.js';
import { loadStoreData } from './services/storeService.js';

function updateNetworkBadge() {
  const badge = document.getElementById('network-badge');
  if (!badge) return;
  if (navigator.onLine) {
    badge.className = 'badge badge-online';
    badge.textContent = '● Online';
  } else {
    badge.className = 'badge badge-offline';
    badge.textContent = '● Offline';
  }
}

function init() {
  const data = loadStoreData();
  const container = document.getElementById('app-view');

  subscribe((currentState) => {
    renderNavbar(currentState.activeView);
    renderApp(container);
  });

  updateState({
    user: data.user,
    items: data.items,
    debtors: data.debtors,
    sales: data.sales,
    isOnline: navigator.onLine
  });

  window.addEventListener('online', () => {
    updateNetworkBadge();
    updateState({ isOnline: true });
  });
  window.addEventListener('offline', () => {
    updateNetworkBadge();
    updateState({ isOnline: false });
  });
  updateNetworkBadge();

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch((err) => {
      console.warn('No se pudo registrar sw.js:', err);
    });
  }
}

init();
