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
      items: state.items || [],
      debtors: state.debtors || [],
      sales: state.sales || []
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
