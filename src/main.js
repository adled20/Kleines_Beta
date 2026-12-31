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

async function checkAppUpdate() {
  if (!navigator.onLine) return;
  try {
    const res = await fetch(`./version.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return;
    const { version } = await res.json();
    const current = localStorage.getItem('app_version');

    if (current && current !== version) {
      localStorage.setItem('app_version', version);
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      window.location.reload();
      return;
    }

    if (!current) localStorage.setItem('app_version', version);
  } catch (e) {
    // Sin conexión o version.json aún no desplegado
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
    checkAppUpdate();
  });
  window.addEventListener('offline', () => {
    updateNetworkBadge();
    updateState({ isOnline: false });
  });
  updateNetworkBadge();

  // Auto-actualización de la PWA en todos los teléfonos
  if ('serviceWorker' in navigator) {
    let refreshing = false;

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    });

    navigator.serviceWorker
      .register('./sw.js')
      .then((reg) => {
        reg.update();
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') {
            reg.update();
            checkAppUpdate();
          }
        });
      })
      .catch((err) => {
        console.warn('No se pudo registrar sw.js:', err);
      });
  }

  checkAppUpdate();
}

init();
