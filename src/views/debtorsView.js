import { updateState } from '../core/state.js';
import { saveDebtors } from '../services/storeService.js';

const formatCOP = (n) => '$' + Number(n || 0).toLocaleString('es-CO');

export function renderDebtorsView(container, state) {
  const totalDebt = state.debtors.reduce((sum, d) => sum + (d.debt || 0), 0);

  container.innerHTML = `
    <div class="card border-0 shadow-sm p-3 mb-3 rounded-4" style="background:var(--purple-light); color:var(--purple);">
      <div class="small fw-bold opacity-75">CARTERA TOTAL POR COBRAR</div>
      <div class="fs-2 fw-black">${formatCOP(totalDebt)}</div>
    </div>

    <div class="d-flex flex-column gap-2">
      ${
        state.debtors.length === 0
          ? `<div class="card p-3 text-center text-muted small">No hay fiadores registrados.</div>`
          : state.debtors
              .map(
                (d) => `
                  <div class="card border-0 shadow-sm p-3 rounded-4">
                    <div class="d-flex justify-content-between align-items-start">
                      <div>
                        <div class="fw-bold">${d.name}</div>
                        <div class="small text-muted">${d.phone || 'Sin teléfono'} ${d.cc ? `· CC ${d.cc}` : ''}</div>
                      </div>
                      <div class="text-end">
                        <div class="fw-black ${d.debt > 0 ? 'text-danger' : 'text-success'}">${formatCOP(d.debt)}</div>
                      </div>
                    </div>
                    ${
                      d.debt > 0
                        ? `
                          <div class="d-flex gap-2 mt-2">
                            <input
                              type="number"
                              class="form-control form-control-sm rounded-3"
                              placeholder="Monto abono"
                              data-abono-input="${d.id}"
                            />
                            <button
                              type="button"
                              class="btn btn-sm fw-bold text-white rounded-3 text-nowrap"
                              style="background:var(--purple);"
                              data-abono-btn="${d.id}"
                            >
                              Abonar
                            </button>
                          </div>
                        `
                        : `<div class="small text-success fw-bold mt-2"><i class="bi bi-check-circle me-1"></i>Al día</div>`
                    }
                  </div>
                `
              )
              .join('')
      }
    </div>
  `;

  container.querySelectorAll('[data-abono-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.abonoBtn;
      const input = container.querySelector(`[data-abono-input="${id}"]`);
      const amount = Number(input?.value || 0);
      if (amount <= 0) return alert('Ingresa un monto válido para abonar.');

      const nextDebtors = state.debtors.map((d) =>
        d.id === id ? { ...d, debt: Math.max(0, (d.debt || 0) - amount) } : d
      );
      saveDebtors(nextDebtors);
      updateState({ debtors: nextDebtors });
    });
  });
}
