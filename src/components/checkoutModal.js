import { state, updateState } from '../core/state.js';
import { saveDebtors, saveSales, saveItems } from '../services/storeService.js';

export function openCheckoutModal(total) {
  const root = document.getElementById('modal-root');
  if (!root) return;

  let method = 'efectivo';
  let cashReceived = '';
  let evidenceName = '';
  let selectedDebtorId = state.debtors[0]?.id || '';
  let abono = 0;
  let creatingDebtor = false;

  const formatCOP = (n) => '$' + Number(n || 0).toLocaleString('es-CO');

  function render() {
    const change = Math.max(0, Number(cashReceived || 0) - total);

    const methodContent =
      method === 'efectivo'
        ? `
          <div class="mb-3">
            <label class="form-label fw-bold small text-muted">ENTRADA (Efectivo recibido)</label>
            <input id="chk-cash" type="number" class="form-control form-control-lg rounded-3" placeholder="Ej: 20000" value="${cashReceived}" />
          </div>
          <div class="d-flex justify-content-between align-items-center p-3 rounded-3 mb-3" style="background:var(--green-bg); color:var(--green);">
            <span class="fw-bold">VUELTA:</span>
            <span id="chk-change" class="fs-4 fw-black">${formatCOP(change)}</span>
          </div>
        `
        : method === 'nequi'
        ? `
          <div class="mb-3">
            <label class="form-label fw-bold small text-muted">EVIDENCIA (Comprobante Nequi)</label>
            <input id="chk-evidence" type="file" accept="image/*" capture="environment" class="form-control rounded-3" />
            ${
              evidenceName
                ? `<div class="small text-success fw-bold mt-2"><i class="bi bi-check-circle me-1"></i>Adjunto: ${evidenceName}</div>`
                : `<div class="small text-muted mt-1">Toma o sube una captura del pago.</div>`
            }
          </div>
        `
        : creatingDebtor
        ? `
          <div class="p-3 rounded-3 bg-light border mb-3">
            <h6 class="fw-bold mb-2">NUEVO FIADOR</h6>
            <input id="new-d-name" class="form-control mb-2 rounded-3" placeholder="Nombre completo" />
            <input id="new-d-phone" class="form-control mb-2 rounded-3" placeholder="Número (WhatsApp)" />
            <input id="new-d-cc" class="form-control mb-2 rounded-3" placeholder="CC / Cédula" />
            <div class="d-flex gap-2">
              <button id="btn-save-debtor" type="button" class="btn btn-sm text-white fw-bold flex-fill" style="background:var(--purple);">Guardar Fiador</button>
              <button id="btn-cancel-debtor" type="button" class="btn btn-sm btn-outline-secondary">Cancelar</button>
            </div>
          </div>
        `
        : `
          <div class="mb-2">
            <label class="form-label fw-bold small text-muted">BUSCAR FIADOR</label>
            <select id="chk-debtor" class="form-select rounded-3 mb-2">
              ${state.debtors
                .map(
                  (d) =>
                    `<option value="${d.id}" ${d.id === selectedDebtorId ? 'selected' : ''}>${d.name} (Debe: ${formatCOP(d.debt)})</option>`
                )
                .join('')}
            </select>
            <button id="btn-new-debtor" type="button" class="btn btn-sm w-100 fw-bold mb-3" style="background:var(--purple-light); color:var(--purple);">
              ¿NO EXISTE? Crear nuevo fiador
            </button>
            <label class="form-label fw-bold small text-muted">ABONO INICIAL (Opcional)</label>
            <input id="chk-abono" type="number" class="form-control rounded-3" placeholder="0" value="${abono || ''}" />
          </div>
        `;

    root.innerHTML = `
      <div class="modal-backdrop" id="chk-backdrop">
        <div class="modal-sheet">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <h5 class="fw-bold mb-0">Cobrar Venta</h5>
            <button type="button" class="btn-close" id="chk-close"></button>
          </div>

          <div class="d-flex justify-content-between align-items-center p-3 rounded-4 mb-3" style="background:var(--purple-light); color:var(--purple);">
            <span class="fw-bold">TOTAL:</span>
            <span class="fs-3 fw-black">${formatCOP(total)}</span>
          </div>

          <div class="pay-tabs">
            <button type="button" class="pay-tab ${method === 'efectivo' ? 'active' : ''}" data-method="efectivo">
              <i class="bi bi-cash me-1"></i>EFECTIVO
            </button>
            <button type="button" class="pay-tab ${method === 'nequi' ? 'active' : ''}" data-method="nequi">
              <i class="bi bi-phone me-1"></i>NEQUI
            </button>
            <button type="button" class="pay-tab ${method === 'credito' ? 'active' : ''}" data-method="credito">
              <i class="bi bi-person-check me-1"></i>CRÉDITO
            </button>
          </div>

          ${methodContent}

          <button id="chk-confirm" type="button" class="btn btn-lg w-100 fw-bold text-white rounded-4 mt-2" style="background:var(--purple);">
            CONFIRMAR COBRO
          </button>
        </div>
      </div>
    `;

    root.querySelector('#chk-close').addEventListener('click', () => (root.innerHTML = ''));
    root.querySelector('#chk-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'chk-backdrop') root.innerHTML = '';
    });

    root.querySelectorAll('.pay-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        method = btn.dataset.method;
        creatingDebtor = false;
        render();
      });
    });

    const cashInput = root.querySelector('#chk-cash');
    if (cashInput) {
      cashInput.addEventListener('input', (e) => {
        cashReceived = e.target.value;
        const c = Math.max(0, Number(cashReceived || 0) - total);
        root.querySelector('#chk-change').textContent = formatCOP(c);
      });
    }

    const evInput = root.querySelector('#chk-evidence');
    if (evInput) {
      evInput.addEventListener('change', (e) => {
        evidenceName = e.target.files?.[0]?.name || '';
        render();
      });
    }

    const debtorSel = root.querySelector('#chk-debtor');
    if (debtorSel) {
      debtorSel.addEventListener('change', (e) => (selectedDebtorId = e.target.value));
    }

    const abonoInput = root.querySelector('#chk-abono');
    if (abonoInput) {
      abonoInput.addEventListener('input', (e) => (abono = Number(e.target.value || 0)));
    }

    const btnNew = root.querySelector('#btn-new-debtor');
    if (btnNew) {
      btnNew.addEventListener('click', () => {
        creatingDebtor = true;
        render();
      });
    }

    const btnCancel = root.querySelector('#btn-cancel-debtor');
    if (btnCancel) {
      btnCancel.addEventListener('click', () => {
        creatingDebtor = false;
        render();
      });
    }

    const btnSaveDebtor = root.querySelector('#btn-save-debtor');
    if (btnSaveDebtor) {
      btnSaveDebtor.addEventListener('click', () => {
        const name = root.querySelector('#new-d-name').value.trim();
        const phone = root.querySelector('#new-d-phone').value.trim();
        const cc = root.querySelector('#new-d-cc').value.trim();
        if (!name) return alert('Escribe el nombre del fiador.');
        const newDebtor = { id: 'd-' + Date.now(), name, phone, cc, debt: 0, days: 0, history: [] };
        const updated = [...state.debtors, newDebtor];
        saveDebtors(updated);
        updateState({ debtors: updated });
        selectedDebtorId = newDebtor.id;
        creatingDebtor = false;
        render();
      });
    }

    root.querySelector('#chk-confirm').addEventListener('click', () => {
      let debtorName = null;
      let nextDebtors = state.debtors;

      if (method === 'credito') {
        const d = state.debtors.find((x) => x.id === selectedDebtorId);
        if (!d) return alert('Selecciona o crea un fiador.');
        debtorName = d.name;
        const saldo = Math.max(0, total - Number(abono || 0));
        nextDebtors = state.debtors.map((x) =>
          x.id === d.id
            ? {
                ...x,
                debt: x.debt + saldo,
                history: [...(x.history || []), { date: new Date().toLocaleDateString('es-CO'), total, abono, saldo }]
              }
            : x
        );
        saveDebtors(nextDebtors);
      }

      const nextItems = state.items.map((item) => {
        const inCart = state.cart.find((c) => c.id === item.id);
        return inCart ? { ...item, stock: Math.max(0, (item.stock || 0) - inCart.qty) } : item;
      });
      saveItems(nextItems);

      const newSale = {
        id: 'v-' + Date.now(),
        method,
        total,
        abono: method === 'credito' ? Number(abono || 0) : 0,
        items: [...state.cart],
        debtorName,
        evidence: evidenceName || null,
        createdAt: new Date().toISOString()
      };
      const nextSales = [newSale, ...state.sales];
      saveSales(nextSales);

      root.innerHTML = '';
      updateState({ cart: [], items: nextItems, debtors: nextDebtors, sales: nextSales, x10Mode: false });
      alert(`Venta registrada (${method.toUpperCase()}): ${formatCOP(total)}`);
    });
  }

  render();
}
