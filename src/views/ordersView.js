export function renderOrdersView(container, state) {
  const lowStock = state.items.filter(
    (it) => it.status === 'ok' && it.price > 0 && (it.stock ?? 0) <= 5
  );

  const whatsappText = lowStock
    .map((it) => `- ${it.name} (Quedan: ${it.stock ?? 0})`)
    .join('\n');

  container.innerHTML = `
    <div class="card border-0 shadow-sm p-3 mb-3 rounded-4">
      <div class="d-flex justify-content-between align-items-center">
        <div>
          <h6 class="fw-bold mb-0"><i class="bi bi-exclamation-triangle text-warning me-1"></i>Stock bajo</h6>
          <div class="small text-muted">Productos con 5 unidades o menos</div>
        </div>
        <span class="badge rounded-pill fs-6" style="background:var(--purple);">${lowStock.length}</span>
      </div>
    </div>

    ${
      lowStock.length === 0
        ? `<div class="card p-3 text-center text-muted small">Todo el inventario tiene stock suficiente.</div>`
        : `
          <div class="d-flex flex-column gap-2 mb-3">
            ${lowStock
              .map(
                (it) => `
                  <div class="card border-0 shadow-sm p-3 rounded-4 d-flex flex-row justify-content-between align-items-center">
                    <div>
                      <div class="fw-bold">${it.name}</div>
                      <div class="small text-muted">${it.bodega || it.zone || 'Sin ubicación'}</div>
                    </div>
                    <span class="badge bg-danger-subtle text-danger rounded-pill">${it.stock ?? 0} uds</span>
                  </div>
                `
              )
              .join('')}
          </div>

          <button id="btn-copy-wa" type="button" class="btn btn-lg w-100 fw-bold text-white rounded-4" style="background:#25D366;">
            <i class="bi bi-whatsapp me-2"></i>Copiar pedido para WhatsApp
          </button>
        `
    }
  `;

  const copyBtn = container.querySelector('#btn-copy-wa');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const msg = `Hola, necesito pedir estos productos:\n${whatsappText}`;
      navigator.clipboard
        .writeText(msg)
        .then(() => alert('Lista copiada. Ya puedes pegarla en WhatsApp.'))
        .catch(() => prompt('Copia este texto:', msg));
    });
  }
}
