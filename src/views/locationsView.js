import { openLocationModal } from '../components/LocationModal.js';

const ZONES = [
  { id: 'all', label: 'Todos' },
  { id: 'orange', label: 'Naranja' },
  { id: 'black', label: 'Negro' },
  { id: 'gaveta2', label: 'Gaveta 2', matchText: 'gaveta 2' },
  { id: 'gaveta3', label: 'Gaveta 3', matchText: 'gaveta 3' },
  { id: 'gaveta4', label: 'Gaveta 4', matchText: 'gaveta 4' }
];

export function renderLocationsView(container, state) {
  let activeZone = state.locFilterZone || 'all';
  const query = (state.locQuery || '').toLowerCase().trim();

  const filtered = state.items.filter((it) => {
    const bodegaLower = (it.bodega || '').toLowerCase();
    const zoneObj = ZONES.find((z) => z.id === activeZone);

    let matchZone = true;
    if (activeZone === 'orange' || activeZone === 'black') {
      matchZone = it.zone === activeZone;
    } else if (zoneObj?.matchText) {
      matchZone = it.zone === activeZone || bodegaLower.includes(zoneObj.matchText);
    }

    const matchQuery =
      !query ||
      it.name.toLowerCase().includes(query) ||
      bodegaLower.includes(query);

    return matchZone && matchQuery;
  });

  container.innerHTML = `
    <div class="mb-2">
      <input
        id="loc-search"
        type="search"
        class="form-control rounded-4 shadow-sm"
        placeholder="Buscar por producto o gaveta..."
        value="${state.locQuery || ''}"
      />
    </div>

    <div class="d-flex gap-2 overflow-auto pb-2 mb-2">
      ${ZONES.map(
        (z) => `
          <button
            type="button"
            class="btn btn-sm rounded-pill fw-bold text-nowrap ${activeZone === z.id ? 'text-white' : 'bg-light text-dark'}"
            style="${activeZone === z.id ? 'background:var(--purple);' : ''}"
            data-zone="${z.id}"
          >
            ${z.label}
          </button>
        `
      ).join('')}
    </div>

    <div class="d-flex flex-column gap-2">
      ${
        filtered.length === 0
          ? `<div class="card p-3 text-center text-muted small">No se encontraron productos en esta zona.</div>`
          : filtered
              .map((it) => {
                const coord = it.row && it.col ? `F${it.row}·C${it.col}` : 'Sin coord.';
                const hasBodega = Boolean(it.bodega);

                return `
                  <button
                    type="button"
                    class="card p-3 border-0 shadow-sm text-start w-100 rounded-4"
                    data-open-loc="${it.id}"
                  >
                    <div class="d-flex justify-content-between align-items-center">
                      <div>
                        <div class="fw-bold">${it.name}</div>
                        <div class="small text-muted">
                          <i class="bi bi-geo-alt me-1"></i>${it.zone || 'Sin zona'} · ${coord}
                          ${
                            hasBodega
                              ? `<div class="text-success fw-semibold mt-1"><i class="bi bi-box-seam me-1"></i>También en: ${it.bodega}</div>`
                              : ''
                          }
                        </div>
                      </div>
                      <span class="badge rounded-pill bg-light text-dark border">${it.stock ?? 0} uds</span>
                    </div>
                  </button>
                `;
              })
              .join('')
      }
    </div>
  `;

  container.querySelector('#loc-search').addEventListener('input', (e) => {
    state.locQuery = e.target.value;
    renderLocationsView(container, state);
    const next = document.getElementById('loc-search');
    if (next) {
      next.focus();
      next.setSelectionRange(e.target.value.length, e.target.value.length);
    }
  });

  container.querySelectorAll('[data-zone]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.locFilterZone = btn.dataset.zone;
      renderLocationsView(container, state);
    });
  });

  container.querySelectorAll('[data-open-loc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = state.items.find((x) => x.id === btn.dataset.openLoc);
      if (item) openLocationModal(item);
    });
  });
}
