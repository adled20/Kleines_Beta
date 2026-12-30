import { updateState } from '../core/state.js';
import { openCheckoutModal } from '../components/checkoutModal.js';
import { openLocationModal } from '../components/LocationModal.js';


const formatCOP = (n) => '$' + Number(n || 0).toLocaleString('es-CO');

export function renderPosView(container, state) {
  const query = (state.posQuery || '').toLowerCase().trim();
  const sellable = state.items.filter(
    (it) =>
      it.status === 'ok' &&
      it.price > 0 &&
      it.name !== 'Billetes' &&
      it.name !== 'Monedas' &&
      (!query ||
        it.name.toLowerCase().includes(query) ||
        (it.tags || []).some((t) => t.toLowerCase().includes(query)))
  );

  const visible = sellable.slice(0, 12);
  const total = state.cart.reduce((sum, c) => sum + c.price * c.qty, 0);

  container.innerHTML = `
    <div class="mb-2">
      <input
        id="pos-search"
        type="search"
        class="form-control form-control-lg rounded-4 shadow-sm border-2"
        placeholder="Buscar producto o síntoma..."
        value="${state.posQuery || ''}"
      />
    </div>

    <div class="pos-grid">
      ${visible
        .map(
          (item) => `
          <div class="pos-tile" data-add="${item.id}" role="button" tabindex="0">
            <div class="d-flex justify-content-between align-items-start gap-1">
              <div class="pos-tile-name">${item.name}</div>
              <button
                type="button"
                class="btn btn-sm p-0 px-1 border-0"
                style="color:var(--purple);"
                data-loc="${item.id}"
                title="Ver ubicación"
              >
                <i class="bi bi-geo-alt-fill"></i>
              </button>
            </div>
            <div class="pos-tile-foot">
              <span>${formatCOP(item.price)}</span>
              <span class="text-muted">${item.stock ?? 0}</span>
            </div>
          </div>
        `
        )
        .join('')}
    </div>

    <div class="cart-card mt-3">
      <div class="cart-header">
        <span class="fw-bold"><i class="bi bi-basket2 me-1"></i>LISTA DE COMPRA</span>
        <button id="btn-x10" type="button" class="x10-badge ${state.x10Mode ? 'active' : ''}">
          X10+
        </button>
      </div>

      ${
        state.cart.length === 0
          ? `<p class="text-muted small mb-0 text-center py-2">Toca un producto arriba para agregarlo.</p>`
          : `
            <div class="mb-3">
              ${state.cart
                .map(
                  (c) => `
                  <div class="cart-row">
                    <div class="flex-grow-1">
                      <div class="fw-bold small">${c.name}</div>
                      <div class="text-muted" style="font-size:0.75rem;">${c.qty} × ${formatCOP(c.price)} = <strong>${formatCOP(c.qty * c.price)}</strong></div>
                    </div>
                    <div class="qty-pill">
                      <button type="button" class="qty-plus" data-inc="${c.id}">+</button>
                      <button type="button" class="qty-del" data-del="${c.id}"><i class="bi bi-trash3"></i></button>
                      <button type="button" class="qty-minus" data-dec="${c.id}">-</button>
                    </div>
                  </div>
                `
                )
                .join('')}
            </div>

            <div class="d-flex justify-content-between align-items-center mb-3 px-1">
              <span class="fw-bold text-muted">TOTAL:</span>
              <span class="fs-4 fw-black" style="color:var(--purple);">${formatCOP(total)}</span>
            </div>

            <button id="btn-checkout" type="button" class="btn btn-lg w-100 fw-bold text-white rounded-4" style="background:var(--purple);">
              COBRAR ${formatCOP(total)}
            </button>
          `
      }
    </div>
  `;

  const searchInput = container.querySelector('#pos-search');
  searchInput.addEventListener('input', (e) => {
    const val = e.target.value;
    updateState({ posQuery: val });
    const next = document.getElementById('pos-search');
    if (next) {
      next.focus();
      next.setSelectionRange(val.length, val.length);
    }
  });

  container.querySelector('#btn-x10').addEventListener('click', () => {
    updateState({ x10Mode: !state.x10Mode });
  });

  container.querySelectorAll('[data-add]').forEach((tile) => {
    tile.addEventListener('click', () => {
      const id = tile.dataset.add;
      const item = state.items.find((x) => x.id === id);
      if (!item) return;
      const step = state.x10Mode ? 10 : 1;
      const exists = state.cart.find((c) => c.id === id);
      const nextCart = exists
        ? state.cart.map((c) => (c.id === id ? { ...c, qty: c.qty + step } : c))
        : [...state.cart, { id: item.id, name: item.name, price: item.price, qty: step }];
      updateState({ cart: nextCart });
    });
  });

  container.querySelectorAll('[data-loc]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const item = state.items.find((x) => x.id === btn.dataset.loc);
      if (item) openLocationModal(item);
    });
  });

  container.querySelectorAll('[data-inc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.inc;
      const step = state.x10Mode ? 10 : 1;
      updateState({
        cart: state.cart.map((c) => (c.id === id ? { ...c, qty: c.qty + step } : c))
      });
    });
  });

  container.querySelectorAll('[data-dec]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.dec;
      const step = state.x10Mode ? 10 : 1;
      updateState({
        cart: state.cart
          .map((c) => (c.id === id ? { ...c, qty: c.qty - step } : c))
          .filter((c) => c.qty > 0)
      });
    });
  });

  container.querySelectorAll('[data-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.del;
      updateState({ cart: state.cart.filter((c) => c.id !== id) });
    });
  });

  const checkoutBtn = container.querySelector('#btn-checkout');
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => openCheckoutModal(total));
  }
}
