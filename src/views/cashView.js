const formatCOP = (n) => '$' + Number(n || 0).toLocaleString('es-CO');

export function renderCashView(container, state) {
  const sales = state.sales || [];

  const sumBy = (method) =>
    sales.filter((s) => s.method === method).reduce((sum, s) => sum + (s.total || 0), 0);

  const efectivo = sumBy('efectivo');
  const nequi = sumBy('nequi');
  const credito = sumBy('credito');
  const totalGeneral = efectivo + nequi + credito;

  container.innerHTML = `
    <div class="card border-0 shadow-sm p-3 mb-3 rounded-4" style="background:var(--purple); color:#fff;">
      <div class="small fw-bold opacity-75">TOTAL VENTAS REGISTRADAS</div>
      <div class="fs-2 fw-black">${formatCOP(totalGeneral)}</div>
      <div class="small opacity-75">${sales.length} venta(s)</div>
    </div>

    <div class="row g-2 mb-3">
      <div class="col-4">
        <div class="card border-0 shadow-sm p-2 text-center rounded-4">
          <div class="small text-muted fw-bold">Efectivo</div>
          <div class="fw-black text-success small">${formatCOP(efectivo)}</div>
        </div>
      </div>
      <div class="col-4">
        <div class="card border-0 shadow-sm p-2 text-center rounded-4">
          <div class="small text-muted fw-bold">Nequi</div>
          <div class="fw-black small" style="color:var(--purple);">${formatCOP(nequi)}</div>
        </div>
      </div>
      <div class="col-4">
        <div class="card border-0 shadow-sm p-2 text-center rounded-4">
          <div class="small text-muted fw-bold">Crédito</div>
          <div class="fw-black text-danger small">${formatCOP(credito)}</div>
        </div>
      </div>
    </div>

    <h6 class="fw-bold mb-2">Últimas ventas</h6>
    <div class="d-flex flex-column gap-2">
      ${
        sales.length === 0
          ? `<div class="card p-3 text-center text-muted small">Aún no hay ventas registradas.</div>`
          : sales
              .slice(0, 20)
              .map(
                (s) => `
                  <div class="card border-0 shadow-sm p-3 rounded-4">
                    <div class="d-flex justify-content-between align-items-center">
                      <div>
                        <span class="badge bg-light text-dark border text-uppercase">${s.method}</span>
                        ${s.debtorName ? `<span class="small fw-bold ms-1">${s.debtorName}</span>` : ''}
                        <div class="small text-muted mt-1">
                          ${(s.items || []).map((i) => `${i.qty}× ${i.name}`).join(', ')}
                        </div>
                      </div>
                      <div class="fw-black" style="color:var(--purple);">${formatCOP(s.total)}</div>
                    </div>
                  </div>
                `
              )
              .join('')
      }
    </div>
  `;
}
