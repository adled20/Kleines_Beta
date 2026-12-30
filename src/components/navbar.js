import { navigateTo } from '../core/router.js';

const NAV_ITEMS = [
  { id: 'pos', icon: 'bi-cart3', label: 'Vender' },
  { id: 'locations', icon: 'bi-geo-alt', label: 'Ubicación' },
  { id: 'debtors', icon: 'bi-people', label: 'Deudores' },
  { id: 'cash', icon: 'bi-cash-coin', label: 'Caja' },
  { id: 'orders', icon: 'bi-box-seam', label: 'Pedidos' }
];

export function renderNavbar(activeView) {
  const nav = document.getElementById('app-navbar');
  if (!nav) return;

  nav.innerHTML = NAV_ITEMS.map(
    (item) => `
      <button
        class="tab-btn ${activeView === item.id ? 'active' : ''}"
        data-view="${item.id}"
        type="button"
      >
        <i class="bi ${item.icon} fs-5 lh-1"></i>
        <span>${item.label}</span>
      </button>
    `
  ).join('');

  nav.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => navigateTo(btn.dataset.view));
  });
}
