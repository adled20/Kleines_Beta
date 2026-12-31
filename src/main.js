import { state, subscribe, updateState } from './core/state.js';
import { renderApp } from './core/router.js';
import { renderNavbar } from './components/navbar.js';
import { loadFromCloud } from './services/storeService.js';
import { listenAuthState, logoutUser } from './services/authService.js';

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
  const container = document.getElementById('app-view');

  subscribe((currentState) => {
    renderNavbar(currentState.activeView);
    renderApp(container);
  });

  const logoutBtn = document.getElementById('btn-logout');
  const staffBtn = document.getElementById('btn-staff');

  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      if (confirm('¿Seguro que quieres cerrar sesión?')) {
        await logoutUser();
      }
    });
  }

  staffBtn?.addEventListener('click', () => {
    updateState({ activeView: 'staff' });
  });

  // Escucha el estado real de autenticación en Firebase
  listenAuthState(async (user) => {
    if (!user) {
      logoutBtn?.classList.add('d-none');
      staffBtn?.classList.add('d-none');
      updateState({
        user: null,
        items: [],
        debtors: [],
        sales: [],
        activeView: 'auth',
        isOnline: navigator.onLine
      });
      return;
    }

    logoutBtn?.classList.remove('d-none');
    staffBtn?.classList.remove('d-none');

    const authUser = {
      uid: user.uid,
      email: user.email,
      name: user.displayName || user.email.split('@')[0]
    };

    const cloudData = await loadFromCloud({
      items: [],
      debtors: [],
      sales: []
    });

    updateState({
      user: authUser,
      items: cloudData.items,
      debtors: cloudData.debtors,
      sales: cloudData.sales,
      activeView: state.activeView === 'auth' ? 'pos' : state.activeView,
      isOnline: navigator.onLine
    });
  });

  // Rebote táctil inmediato en toques rápidos (móvil y PC)
  document.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('.btn, .pos-tile, .tab-btn, .qty-pill button, .x10-badge, .pay-tab, [role="button"], .card[data-open-loc]');
    if (!el || el.disabled) return;

    el.classList.remove('tap-pop');
    void el.offsetWidth; // Reinicia la animación si tocan muy rápido varias veces
    el.classList.add('tap-pop');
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

