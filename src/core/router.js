import { state, updateState } from './state.js';
import { renderAuthView } from '../views/authView.js';
import { renderPosView } from '../views/posView.js';
import { renderLocationsView } from '../views/locationsView.js';
import { renderDebtorsView } from '../views/debtorsView.js';
import { renderCashView } from '../views/cashView.js';
import { renderOrdersView } from '../views/ordersView.js';
import { renderProductFormView } from '../views/productFormView.js';
import { renderStaffView } from '../views/staffView.js';
import { renderLocationManagerView } from '../views/locationManagerView.js';

let lastView = null;

const viewMap = {
  pos: renderPosView,
  locations: renderLocationsView,
  debtors: renderDebtorsView,
  cash: renderCashView,
  orders: renderOrdersView,
  productForm: renderProductFormView,
  staff: renderStaffView,
  locationManager: renderLocationManagerView
};


export function navigateTo(viewName) {
  if (!viewMap[viewName]) return;
  updateState({ activeView: viewName });
}

export function renderApp(container) {
  const header = document.getElementById('app-header');
  const navbar = document.getElementById('app-navbar');
  const headerUser = document.getElementById('header-user');

  if (!state.user) {
    lastView = null;
    document.body.classList.remove('with-chrome');
    header.classList.add('hidden');
    navbar.classList.add('hidden');
    renderAuthView(container, state);
    return;
  }

  document.body.classList.add('with-chrome');
  header.classList.remove('hidden');
  navbar.classList.remove('hidden');
  headerUser.textContent = state.user.name || 'Mostrador';

  const renderer = viewMap[state.activeView] || renderPosView;

  // Anima SOLO cuando cambias de pantalla (evita parpadeos al filtrar o editar)
  if (lastView !== state.activeView) {
    container.classList.remove('view-enter');
    void container.offsetWidth; // Reinicia la animación una única vez
    container.classList.add('view-enter');
    lastView = state.activeView;
  }

  renderer(container, state);
}

