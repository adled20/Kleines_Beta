import { state, updateState } from './state.js';
import { renderAuthView } from '../views/authView.js';
import { renderPosView } from '../views/posView.js';
import { renderLocationsView } from '../views/locationsView.js';
import { renderDebtorsView } from '../views/debtorsView.js';
import { renderCashView } from '../views/cashView.js';
import { renderOrdersView } from '../views/ordersView.js';

const viewMap = {
  pos: renderPosView,
  locations: renderLocationsView,
  debtors: renderDebtorsView,
  cash: renderCashView,
  orders: renderOrdersView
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
  renderer(container, state);
}
