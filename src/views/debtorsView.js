import { updateState } from '../core/state.js';
import { saveDebtors, deleteDebtorFromCloud } from '../services/storeService.js';

const formatCOP = (n) => '$' + Number(n || 0).toLocaleString('es-CO');

const formatDate = (iso) => {
  if (!iso) return 'Sin fecha';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Sin fecha';
  return d.toLocaleDateString('es-CO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

function openAbonoModal(debtor, onConfirm) {
  let selectedMethod = 'Efectivo';
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';

  backdrop.innerHTML = `
    <div class="modal-sheet">
      <div class="d-flex justify-content-between align-items-start mb-3">
        <div>
          <h5 class="fw-bold mb-0">Registrar abono</h5>
          <small class="text-muted">${debtor.name}</small>
        </div>
        <button type="button" class="btn btn-sm btn-light border rounded-3" id="abono-close-btn">
          <i class="bi bi-x-lg"></i>
        </button>
      </div>

      <div class="p-3 rounded-3 mb-3 d-flex justify-content-between align-items-center" style="background:var(--purple-light); color:var(--purple);">
        <span class="small fw-bold">Saldo pendiente</span>
        <span class="fs-5 fw-black">${formatCOP(debtor.debt)}</span>
      </div>

      <form id="abono-form">
        <div class="mb-3">
          <label class="form-label small fw-bold text-muted">Monto a abonar</label>
          <input
            type="number"
            id="abono-amount-input"
            class="form-control form-control-lg rounded-3 fw-bold"
            placeholder="0"
            min="1"
            step="any"
            required
          />
          <div class="d-flex gap-2 mt-2">
            <button type="button" class="btn btn-sm btn-outline-secondary rounded-3 flex-fill" id="btn-pay-half">
              50% (${formatCOP(Math.round(debtor.debt / 2))})
            </button>
            <button type="button" class="btn btn-sm btn-outline-success rounded-3 flex-fill fw-bold" id="btn-pay-all">
              Saldar todo
            </button>
          </div>
        </div>

        <div class="mb-3">
          <label class="form-label small fw-bold text-muted">Forma de pago</label>
          <div class="d-flex gap-2" id="abono-method-group">
            <button
              type="button"
              class="btn btn-sm rounded-3 fw-bold flex-fill d-flex align-items-center justify-content-center gap-1 text-white"
              style="background:var(--purple);"
              data-abono-method="Efectivo"
            >
              <i class="bi bi-cash"></i> Efectivo
            </button>
            <button
              type="button"
              class="btn btn-sm btn-light border rounded-3 fw-bold flex-fill d-flex align-items-center justify-content-center gap-1"
              data-abono-method="Nequi"
            >
              <i class="bi bi-phone"></i> Nequi
            </button>
            <button
              type="button"
              class="btn btn-sm btn-light border rounded-3 fw-bold flex-fill d-flex align-items-center justify-content-center gap-1"
              data-abono-method="Transferencia"
            >
              <i class="bi bi-bank"></i> Transf.
            </button>
          </div>
        </div>

        <div class="d-flex gap-2 mt-4">
          <button type="button" class="btn btn-light rounded-3 flex-fill" id="abono-cancel-btn">Cancelar</button>
          <button type="submit" class="btn text-white fw-bold rounded-3 flex-fill" style="background:var(--purple);">
            Confirmar abono
          </button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(backdrop);

  const input = backdrop.querySelector('#abono-amount-input');
  input?.focus();

  const close = () => backdrop.remove();
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  backdrop.querySelector('#abono-close-btn')?.addEventListener('click', close);
  backdrop.querySelector('#abono-cancel-btn')?.addEventListener('click', close);

  backdrop.querySelector('#btn-pay-half')?.addEventListener('click', () => {
    input.value = Math.round(debtor.debt / 2);
  });
  backdrop.querySelector('#btn-pay-all')?.addEventListener('click', () => {
    input.value = debtor.debt;
  });

  backdrop.querySelectorAll('[data-abono-method]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedMethod = btn.dataset.abonoMethod;
      backdrop.querySelectorAll('[data-abono-method]').forEach((b) => {
        const active = b.dataset.abonoMethod === selectedMethod;
        b.className = `btn btn-sm rounded-3 fw-bold flex-fill d-flex align-items-center justify-content-center gap-1 ${
          active ? 'text-white' : 'btn-light border'
        }`;
        b.style.background = active ? 'var(--purple)' : '';
      });
    });
  });

  backdrop.querySelector('#abono-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const amount = Number(input.value || 0);
    if (amount <= 0) return;
    onConfirm(amount, selectedMethod);
    close();
  });
}

function openFiadoModal(debtor, onConfirm) {
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';

  backdrop.innerHTML = `
    <div class="modal-sheet">
      <div class="d-flex justify-content-between align-items-start mb-3">
        <div>
          <h5 class="fw-bold mb-0">Registrar fiado</h5>
          <small class="text-muted">${debtor.name}</small>
        </div>
        <button type="button" class="btn btn-sm btn-light border rounded-3" id="fiado-close-btn">
          <i class="bi bi-x-lg"></i>
        </button>
      </div>

      <form id="fiado-form">
        <div class="mb-3">
          <label class="form-label small fw-bold text-muted">Monto fiado</label>
          <input
            type="number"
            id="fiado-amount-input"
            class="form-control form-control-lg rounded-3 fw-bold"
            placeholder="0"
            min="1"
            step="any"
            required
          />
        </div>

        <div class="mb-3">
          <label class="form-label small fw-bold text-muted">Detalle o producto</label>
          <input
            type="text"
            id="fiado-note-input"
            class="form-control rounded-3"
            placeholder="Ej: Acetaminofén + suero"
          />
        </div>

        <div class="d-flex gap-2 mt-4">
          <button type="button" class="btn btn-light rounded-3 flex-fill" id="fiado-cancel-btn">Cancelar</button>
          <button type="submit" class="btn text-white fw-bold rounded-3 flex-fill" style="background:var(--purple);">
            Sumar fiado
          </button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(backdrop);

  const input = backdrop.querySelector('#fiado-amount-input');
  input?.focus();

  const close = () => backdrop.remove();
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  backdrop.querySelector('#fiado-close-btn')?.addEventListener('click', close);
  backdrop.querySelector('#fiado-cancel-btn')?.addEventListener('click', close);

  backdrop.querySelector('#fiado-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const amount = Number(input.value || 0);
    if (amount <= 0) return;
    const note = backdrop.querySelector('#fiado-note-input').value.trim();
    onConfirm(amount, note);
    close();
  });
}

function openDebtorModal(debtor = null, onSave) {
  const isEdit = Boolean(debtor);
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';

  backdrop.innerHTML = `
    <div class="modal-sheet">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h5 class="fw-bold mb-0">${isEdit ? 'Editar cliente' : 'Nuevo cliente'}</h5>
        <button type="button" class="btn btn-sm btn-light border rounded-3" id="debtor-close-btn">
          <i class="bi bi-x-lg"></i>
        </button>
      </div>

      <form id="debtor-form" class="d-flex flex-column gap-3">
        <div>
          <label class="form-label small fw-bold text-muted mb-1">Nombre</label>
          <input
            type="text"
            id="debtor-name"
            class="form-control rounded-3"
            placeholder="Ej: Carlos Pérez"
            value="${(debtor?.name || '').replace(/"/g, '&quot;')}"
            required
          />
        </div>
        <div class="row g-2">
          <div class="col-6">
            <label class="form-label small fw-bold text-muted mb-1">Teléfono</label>
            <input
              type="tel"
              id="debtor-phone"
              class="form-control rounded-3"
              placeholder="300 000 0000"
              value="${(debtor?.phone || '').replace(/"/g, '&quot;')}"
            />
          </div>
          <div class="col-6">
            <label class="form-label small fw-bold text-muted mb-1">Cédula (opcional)</label>
            <input
              type="text"
              id="debtor-cc"
              class="form-control rounded-3"
              placeholder="CC"
              value="${(debtor?.cc || '').replace(/"/g, '&quot;')}"
            />
          </div>
        </div>
        <div>
          <label class="form-label small fw-bold text-muted mb-1">Deuda actual</label>
          <input
            type="number"
            id="debtor-debt"
            class="form-control rounded-3 fw-bold"
            min="0"
            step="any"
            value="${debtor?.debt ?? 0}"
          />
        </div>

        <div class="d-flex gap-2 mt-2">
          <button type="button" class="btn btn-light rounded-3 flex-fill" id="debtor-cancel-btn">Cancelar</button>
          <button type="submit" class="btn text-white fw-bold rounded-3 flex-fill" style="background:var(--purple);">
            ${isEdit ? 'Guardar cambios' : 'Crear cliente'}
          </button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(backdrop);

  const nameInput = backdrop.querySelector('#debtor-name');
  nameInput?.focus();

  const close = () => backdrop.remove();
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  backdrop.querySelector('#debtor-close-btn')?.addEventListener('click', close);
  backdrop.querySelector('#debtor-cancel-btn')?.addEventListener('click', close);

  backdrop.querySelector('#debtor-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = nameInput.value.trim();
    if (!name) return;

    const phone = backdrop.querySelector('#debtor-phone').value.trim();
    const cc = backdrop.querySelector('#debtor-cc').value.trim();
    const debt = Math.max(0, Number(backdrop.querySelector('#debtor-debt').value || 0));

    onSave({ name, phone, cc, debt });
    close();
  });
}

function openDebtorProfileModal(debtor, { onAbono, onFiado, onEdit, onDelete }) {
  let activeTab = 'fiados'; // 'fiados' | 'abonos'
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';

  const close = () => backdrop.remove();

  const renderProfile = () => {
    const history = Array.isArray(debtor.history) ? debtor.history : [];
    const fiados = [...history]
      .filter((h) => h.type === 'fiado')
      .sort((a, b) => new Date(b.date) - new Date(a.date));
    const abonos = [...history]
      .filter((h) => h.type === 'abono')
      .sort((a, b) => new Date(b.date) - new Date(a.date));

    const currentList = activeTab === 'fiados' ? fiados : abonos;
    const hasDebt = (debtor.debt || 0) > 0;

    backdrop.innerHTML = `
      <div class="modal-sheet">
        <div class="d-flex justify-content-between align-items-start gap-2 mb-3">
          <div style="min-width: 0;">
            <h5 class="fw-bold mb-0 text-truncate">${debtor.name}</h5>
            <div class="small text-muted">
              <i class="bi bi-telephone me-1"></i>${debtor.phone || 'Sin teléfono'}${debtor.cc ? ` · CC ${debtor.cc}` : ''}
            </div>
          </div>
          <div class="d-flex gap-1 flex-shrink-0">
            <button type="button" class="btn btn-sm btn-light border rounded-3" id="profile-edit-btn" title="Editar datos">
              <i class="bi bi-pencil"></i>
            </button>
            <button type="button" class="btn btn-sm btn-light border rounded-3" id="profile-close-btn" title="Cerrar">
              <i class="bi bi-x-lg"></i>
            </button>
          </div>
        </div>

        <!-- Saldo + acciones rápidas -->
        <div class="p-3 rounded-4 mb-3 d-flex justify-content-between align-items-center" style="background:var(--purple-light); color:var(--purple);">
          <div>
            <div class="small fw-bold opacity-75">Saldo actual</div>
            <div class="fs-4 fw-black lh-1 mt-1">${formatCOP(debtor.debt)}</div>
          </div>
          <div class="d-flex gap-2">
            <button type="button" class="btn btn-sm btn-light border rounded-3 fw-bold d-flex align-items-center gap-1" id="profile-fiado-btn">
              <i class="bi bi-plus-lg"></i> Fiado
            </button>
            ${
              hasDebt
                ? `
                  <button type="button" class="btn btn-sm text-white rounded-3 fw-bold d-flex align-items-center gap-1" style="background:var(--purple);" id="profile-abono-btn">
                    <i class="bi bi-cash-coin"></i> Abonar
                  </button>
                `
                : ''
            }
          </div>
        </div>

        <!-- Pestañas de historial -->
        <div class="d-flex gap-2 mb-2">
          <button
            type="button"
            class="btn btn-sm rounded-3 fw-bold flex-fill ${activeTab === 'fiados' ? 'text-white' : 'bg-light text-dark'}"
            style="${activeTab === 'fiados' ? 'background:var(--purple);' : ''}"
            data-profile-tab="fiados"
          >
            <i class="bi bi-receipt me-1"></i> Fiados (${fiados.length})
          </button>
          <button
            type="button"
            class="btn btn-sm rounded-3 fw-bold flex-fill ${activeTab === 'abonos' ? 'text-white' : 'bg-light text-dark'}"
            style="${activeTab === 'abonos' ? 'background:var(--purple);' : ''}"
            data-profile-tab="abonos"
          >
            <i class="bi bi-wallet2 me-1"></i> Abonos (${abonos.length})
          </button>
        </div>

        <!-- Listado del historial -->
        <div class="d-flex flex-column gap-2 overflow-auto mb-3" style="max-height: 220px;">
          ${
            currentList.length === 0
              ? `<div class="p-3 text-center text-muted small bg-light rounded-3">
                  Sin ${activeTab === 'fiados' ? 'fiados' : 'abonos'} registrados aún.
                </div>`
              : currentList
                  .map(
                    (h) => `
                      <div class="d-flex justify-content-between align-items-center p-2 px-3 rounded-3 bg-light">
                        <div style="min-width: 0;">
                          <div class="small fw-bold text-truncate">${h.note || (h.type === 'fiado' ? 'Fiado' : 'Abono')}</div>
                          <div class="text-muted" style="font-size: 11px;">${formatDate(h.date)}</div>
                        </div>
                        <div class="fw-bold ms-2 flex-shrink-0 ${h.type === 'fiado' ? 'text-danger' : 'text-success'}">
                          ${h.type === 'fiado' ? '+' : '-'}${formatCOP(h.amount)}
                        </div>
                      </div>
                    `
                  )
                  .join('')
          }
        </div>

        <!-- Zona peligrosa: Eliminar fiador -->
        <div class="pt-2 border-top d-flex justify-content-between align-items-center">
          <button
            type="button"
            class="btn btn-sm btn-outline-danger rounded-3 fw-bold d-flex align-items-center gap-1"
            id="profile-delete-btn"
          >
            <i class="bi bi-trash"></i> Eliminar fiador
          </button>
          <button type="button" class="btn btn-sm btn-light border rounded-3 px-3" id="profile-done-btn">
            Cerrar
          </button>
        </div>
      </div>
    `;

    backdrop.querySelector('#profile-close-btn')?.addEventListener('click', close);
    backdrop.querySelector('#profile-done-btn')?.addEventListener('click', close);

    backdrop.querySelectorAll('[data-profile-tab]').forEach((tabBtn) => {
      tabBtn.addEventListener('click', () => {
        activeTab = tabBtn.dataset.profileTab;
        renderProfile();
      });
    });

    backdrop.querySelector('#profile-edit-btn')?.addEventListener('click', () => {
      close();
      onEdit();
    });

    backdrop.querySelector('#profile-fiado-btn')?.addEventListener('click', () => {
      close();
      onFiado();
    });

    backdrop.querySelector('#profile-abono-btn')?.addEventListener('click', () => {
      close();
      onAbono();
    });

    backdrop.querySelector('#profile-delete-btn')?.addEventListener('click', async () => {
      const msg = hasDebt
        ? `¿Eliminar a "${debtor.name}"? Aún tiene un saldo pendiente de ${formatCOP(debtor.debt)}.`
        : `¿Eliminar a "${debtor.name}" de tu lista de fiadores?`;
      if (!confirm(msg)) return;
      close();
      await onDelete();
    });
  };

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });

  document.body.appendChild(backdrop);
  renderProfile();
}

export function renderDebtorsView(container, state) {
  const debtors = state.debtors || [];
  const activeFilter = state.debtorFilter || 'pending'; // 'pending' | 'all' | 'paid'
  const query = (state.debtorQuery || '').toLowerCase().trim();

  const totalDebt = debtors.reduce((sum, d) => sum + (Number(d.debt) || 0), 0);
  const pendingCount = debtors.filter((d) => (d.debt || 0) > 0).length;
  const paidCount = debtors.length - pendingCount;

  const filtered = debtors
    .filter((d) => {
      const hasDebt = (d.debt || 0) > 0;
      if (activeFilter === 'pending' && !hasDebt) return false;
      if (activeFilter === 'paid' && hasDebt) return false;
      if (!query) return true;
      return (
        (d.name || '').toLowerCase().includes(query) ||
        (d.phone || '').toLowerCase().includes(query) ||
        (d.cc || '').toLowerCase().includes(query)
      );
    })
    .sort((a, b) => (b.debt || 0) - (a.debt || 0));

  container.innerHTML = `
    <!-- Resumen compacto -->
    <div class="card border-0 shadow-sm p-3 mb-2 rounded-4" style="background:var(--purple-light); color:var(--purple);">
      <div class="d-flex justify-content-between align-items-center gap-2">
        <div>
          <div class="small fw-bold opacity-75">CARTERA POR COBRAR</div>
          <div class="fs-3 fw-black lh-1 mt-1">${formatCOP(totalDebt)}</div>
        </div>
        <div class="d-flex gap-2 text-center">
          <div class="bg-white rounded-3 px-2 py-1 shadow-sm" style="min-width: 56px;">
            <div class="fw-black text-danger lh-1">${pendingCount}</div>
            <div class="text-muted" style="font-size: 10px;">Deben</div>
          </div>
          <div class="bg-white rounded-3 px-2 py-1 shadow-sm" style="min-width: 56px;">
            <div class="fw-black text-success lh-1">${paidCount}</div>
            <div class="text-muted" style="font-size: 10px;">Al día</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Buscador + Nuevo cliente -->
    <div class="d-flex gap-2 mb-2">
      <input
        id="debtor-search"
        type="search"
        class="form-control rounded-4 shadow-sm"
        style="min-width: 0;"
        placeholder="Buscar nombre, tel o CC..."
        value="${state.debtorQuery || ''}"
      />
      <button
        id="btn-new-debtor"
        type="button"
        class="btn rounded-4 text-white fw-bold text-nowrap px-3 shadow-sm flex-shrink-0 d-flex align-items-center gap-1"
        style="background:var(--purple);"
      >
        <i class="bi bi-person-plus"></i> Nuevo
      </button>
    </div>

    <!-- Filtros rápidos -->
    <div class="d-flex gap-2 mb-2">
      <button
        type="button"
        class="btn btn-sm rounded-3 fw-bold flex-fill ${activeFilter === 'pending' ? 'text-white' : 'bg-light text-dark'}"
        style="${activeFilter === 'pending' ? 'background:var(--purple);' : ''}"
        data-debtor-filter="pending"
      >
        Con deuda (${pendingCount})
      </button>
      <button
        type="button"
        class="btn btn-sm rounded-3 fw-bold flex-fill ${activeFilter === 'all' ? 'text-white' : 'bg-light text-dark'}"
        style="${activeFilter === 'all' ? 'background:var(--purple);' : ''}"
        data-debtor-filter="all"
      >
        Todos (${debtors.length})
      </button>
      <button
        type="button"
        class="btn btn-sm rounded-3 fw-bold flex-fill ${activeFilter === 'paid' ? 'text-white' : 'bg-light text-dark'}"
        style="${activeFilter === 'paid' ? 'background:var(--purple);' : ''}"
        data-debtor-filter="paid"
      >
        Al día (${paidCount})
      </button>
    </div>

    <!-- Lista compacta -->
    <div class="d-flex flex-column gap-2">
      ${
        filtered.length === 0
          ? `<div class="card border-0 shadow-sm p-4 text-center text-muted small rounded-4">
              <i class="bi bi-people fs-3 d-block mb-1 opacity-50"></i>
              No hay clientes en esta vista.
            </div>`
          : filtered
              .map((d) => {
                const hasDebt = (d.debt || 0) > 0;
                const cleanPhone = (d.phone || '').replace(/\D/g, '');
                const waText = encodeURIComponent(
                  `Hola ${d.name}, te escribo de la tienda para recordarte tu saldo pendiente de ${formatCOP(d.debt)}.`
                );
                const waUrl = cleanPhone
                  ? `https://wa.me/${cleanPhone.length === 10 ? '57' + cleanPhone : cleanPhone}?text=${waText}`
                  : '';

                return `
                  <div
                    role="button"
                    tabindex="0"
                    class="card border-0 shadow-sm p-3 rounded-4"
                    data-open-profile="${d.id}"
                  >
                    <div class="d-flex justify-content-between align-items-center gap-2">
                      <div class="flex-grow-1" style="min-width: 0;">
                        <div class="fw-bold text-truncate">${d.name}</div>
                        <div class="small text-muted text-truncate">
                          <i class="bi bi-telephone me-1"></i>${d.phone || 'Sin teléfono'}${d.cc ? ` · CC ${d.cc}` : ''}
                        </div>
                      </div>
                      <div class="text-end flex-shrink-0">
                        <div class="fw-black ${hasDebt ? 'text-danger' : 'text-success'}">${formatCOP(d.debt)}</div>
                        ${
                          hasDebt
                            ? `<span class="badge bg-danger-subtle text-danger rounded-3" style="font-size: 10px;">Pendiente</span>`
                            : `<span class="badge bg-success-subtle text-success rounded-3" style="font-size: 10px;"><i class="bi bi-check-lg"></i> Al día</span>`
                        }
                      </div>
                    </div>

                    <div class="d-flex gap-2 mt-2 pt-2 border-top">
                      ${
                        hasDebt
                          ? `
                            <button
                              type="button"
                              class="btn btn-sm text-white fw-bold rounded-3 flex-grow-1 d-flex align-items-center justify-content-center gap-1"
                              style="background:var(--purple);"
                              data-open-abono="${d.id}"
                            >
                              <i class="bi bi-cash-coin"></i> Abonar
                            </button>
                          `
                          : `
                            <button
                              type="button"
                              class="btn btn-sm btn-light border rounded-3 flex-grow-1 text-muted fw-semibold d-flex align-items-center justify-content-center gap-1"
                              data-open-fiado="${d.id}"
                            >
                              <i class="bi bi-plus-circle"></i> Registrar fiado
                            </button>
                          `
                      }
                      ${
                        waUrl && hasDebt
                          ? `
                            <a
                              href="${waUrl}"
                              target="_blank"
                              rel="noopener noreferrer"
                              class="btn btn-sm btn-outline-success rounded-3 d-flex align-items-center justify-content-center"
                              style="width: 36px; height: 34px;"
                              data-stop-prop="true"
                              title="Recordar por WhatsApp"
                            >
                              <i class="bi bi-whatsapp"></i>
                            </a>
                          `
                          : ''
                      }
                      <button
                        type="button"
                        class="btn btn-sm btn-light border rounded-3 d-flex align-items-center justify-content-center"
                        style="width: 36px; height: 34px;"
                        data-edit-debtor="${d.id}"
                        title="Editar cliente"
                      >
                        <i class="bi bi-pencil"></i>
                      </button>
                    </div>
                  </div>
                `;
              })
              .join('')
      }
    </div>
  `;

  // Helpers para mutar un fiador con historial
  const registerAbono = (debtor, amount, method) => {
    const entry = {
      id: 'h_' + Date.now(),
      type: 'abono',
      amount,
      note: method || 'Efectivo',
      date: new Date().toISOString()
    };
    const nextDebtors = debtors.map((d) =>
      d.id === debtor.id
        ? {
            ...d,
            debt: Math.max(0, (d.debt || 0) - amount),
            history: [entry, ...(d.history || [])]
          }
        : d
    );
    saveDebtors(nextDebtors);
    updateState({ debtors: nextDebtors });
  };

  const registerFiado = (debtor, amount, note) => {
    const entry = {
      id: 'h_' + Date.now(),
      type: 'fiado',
      amount,
      note: note || 'Fiado registrado',
      date: new Date().toISOString()
    };
    const nextDebtors = debtors.map((d) =>
      d.id === debtor.id
        ? {
            ...d,
            debt: (d.debt || 0) + amount,
            history: [entry, ...(d.history || [])]
          }
        : d
    );
    saveDebtors(nextDebtors);
    updateState({ debtors: nextDebtors });
  };

  const removeDebtor = async (debtor) => {
    const nextDebtors = debtors.filter((d) => d.id !== debtor.id);
    saveDebtors(nextDebtors);
    await deleteDebtorFromCloud(debtor.id);
    updateState({ debtors: nextDebtors });
  };

  // Buscar
  container.querySelector('#debtor-search')?.addEventListener('input', (e) => {
    state.debtorQuery = e.target.value;
    renderDebtorsView(container, state);
    const next = document.getElementById('debtor-search');
    if (next) {
      next.focus();
      next.setSelectionRange(e.target.value.length, e.target.value.length);
    }
  });

  // Filtrar
  container.querySelectorAll('[data-debtor-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.debtorFilter = btn.dataset.debtorFilter;
      renderDebtorsView(container, state);
    });
  });

  // Nuevo cliente
  container.querySelector('#btn-new-debtor')?.addEventListener('click', () => {
    openDebtorModal(null, (data) => {
      const initialHistory =
        data.debt > 0
          ? [
              {
                id: 'h_' + Date.now(),
                type: 'fiado',
                amount: data.debt,
                note: 'Saldo inicial',
                date: new Date().toISOString()
              }
            ]
          : [];

      const newDebtor = {
        id: 'd_' + Date.now(),
        ...data,
        history: initialHistory
      };
      const nextDebtors = [newDebtor, ...(state.debtors || [])];
      saveDebtors(nextDebtors);
      updateState({ debtors: nextDebtors });
    });
  });

  // Evitar abrir el perfil al tocar WhatsApp
  container.querySelectorAll('[data-stop-prop]').forEach((el) => {
    el.addEventListener('click', (e) => e.stopPropagation());
  });

  // Abrir perfil al tocar la tarjeta
  container.querySelectorAll('[data-open-profile]').forEach((card) => {
    card.addEventListener('click', () => {
      const debtor = debtors.find((d) => d.id === card.dataset.openProfile);
      if (!debtor) return;

      openDebtorProfileModal(debtor, {
        onAbono: () =>
          openAbonoModal(debtor, (amount, method) => registerAbono(debtor, amount, method)),
        onFiado: () =>
          openFiadoModal(debtor, (amount, note) => registerFiado(debtor, amount, note)),
        onEdit: () =>
          openDebtorModal(debtor, (data) => {
            const nextDebtors = debtors.map((d) =>
              d.id === debtor.id ? { ...d, ...data } : d
            );
            saveDebtors(nextDebtors);
            updateState({ debtors: nextDebtors });
          }),
        onDelete: () => removeDebtor(debtor)
      });
    });
  });

  // Editar cliente
  container.querySelectorAll('[data-edit-debtor]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const debtor = debtors.find((d) => d.id === btn.dataset.editDebtor);
      if (!debtor) return;

      openDebtorModal(debtor, (data) => {
        const nextDebtors = debtors.map((d) =>
          d.id === debtor.id ? { ...d, ...data } : d
        );
        saveDebtors(nextDebtors);
        updateState({ debtors: nextDebtors });
      });
    });
  });

  // Abonar directo
  container.querySelectorAll('[data-open-abono]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const debtor = debtors.find((d) => d.id === btn.dataset.openAbono);
      if (!debtor) return;

      openAbonoModal(debtor, (amount, method) => registerAbono(debtor, amount, method));
    });
  });

  // Fiado directo (para clientes al día)
  container.querySelectorAll('[data-open-fiado]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const debtor = debtors.find((d) => d.id === btn.dataset.openFiado);
      if (!debtor) return;

      openFiadoModal(debtor, (amount, note) => registerFiado(debtor, amount, note));
    });
  });
}
