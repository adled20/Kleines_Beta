import { openLocationModal } from '../components/locationModal.js';
import { updateState } from '../core/state.js';

const DEFAULT_ZONES = [
  { id: 'orange', label: 'Naranja' },
  { id: 'black', label: 'Negro' },
  { id: 'estante_izq', label: 'Estante Izq' },
  { id: 'estante_der', label: 'Estante Der' },
  { id: 'gaveta2', label: 'Gaveta 2', matchText: 'gaveta 2' },
  { id: 'gaveta3', label: 'Gaveta 3', matchText: 'gaveta 3' },
  { id: 'gaveta4', label: 'Gaveta 4', matchText: 'gaveta 4' }
];

function getZones(state) {
  const custom = Array.isArray(state.locations) ? state.locations : [];
  const merged = [...DEFAULT_ZONES];

  custom.forEach((z) => {
    const label = typeof z === 'string' ? z.trim() : (z.label || z.name || z.id || '').trim();
    const id = typeof z === 'string' ? label : (z.id || z.key || label);
    if (!id) return;

    const exists = merged.some(
      (m) => m.id.toLowerCase() === id.toLowerCase() || m.label.toLowerCase() === label.toLowerCase()
    );
    if (!exists) {
      merged.push({ id, label, matchText: label.toLowerCase() });
    }
  });

  return [{ id: 'all', label: 'Todos' }, ...merged];
}


export function renderLocationsView(container, state) {
  const ZONES = getZones(state);
  let activeZone = state.locFilterZone || 'all';
  const query = (state.locQuery || '').toLowerCase().trim();

  const filtered = state.items.filter((it) => {
    const bodegaLower = (it.bodega || '').toLowerCase();
    const zoneObj = ZONES.find((z) => z.id === activeZone);

    let matchZone = true;
    if (activeZone !== 'all') {
      matchZone =
        it.zone === activeZone ||
        (zoneObj?.matchText && bodegaLower.includes(zoneObj.matchText));
    }

    const matchQuery =
      !query ||
      it.name.toLowerCase().includes(query) ||
      bodegaLower.includes(query);

    return matchZone && matchQuery;
  });

  container.innerHTML = `
    <div class="d-flex gap-2 mb-2">
      <input
        id="loc-search"
        type="search"
        class="form-control rounded-4 shadow-sm"
        style="min-width: 0;"
        placeholder="Buscar por producto o gaveta..."
        value="${state.locQuery || ''}"
      />
      <button
        id="btn-new-product"
        type="button"
        class="btn rounded-4 text-white fw-bold text-nowrap px-3 shadow-sm flex-shrink-0"
        style="background:var(--purple);"
      >
        <i class="bi bi-plus-lg"></i> Nuevo
      </button>
    </div>

    <div class="d-flex gap-2 overflow-auto pb-2 mb-2 align-items-center">
      ${ZONES.map(
        (z) => `
          <button
            type="button"
            class="btn btn-sm rounded-pill fw-bold text-nowrap flex-shrink-0 ${activeZone === z.id ? 'text-white' : 'bg-light text-dark'}"
            style="${activeZone === z.id ? 'background:var(--purple);' : ''}"
            data-zone="${z.id}"
          >
            ${z.label}
          </button>
        `
      ).join('')}
    </div>

    <button
      type="button"
      class="btn btn-sm btn-outline-primary w-100 rounded-4 fw-bold py-2 mb-3 shadow-sm d-flex align-items-center justify-content-center gap-2"
      id="btn-manage-locations"
    >
      <i class="bi bi-sliders"></i> Gestionar zonas
    </button>

    <div class="d-flex flex-column gap-2">
      ${
        filtered.length === 0
          ? `<div class="card p-3 text-center text-muted small">No se encontraron productos en esta zona.</div>`
          : filtered
              .map((it) => {
                const coord = it.row && it.col ? `F${it.row}·C${it.col}` : 'Sin coord.';
                const hasBodega = Boolean(it.bodega);
                const zoneLabel =
                  ZONES.find((z) => z.id === it.zone)?.label || it.zone || 'Sin zona';

                return `
                  <div
                    role="button"
                    tabindex="0"
                    class="card p-3 border-0 shadow-sm text-start w-100 rounded-4"
                    data-open-loc="${it.id}"
                  >
                    <div class="d-flex justify-content-between align-items-center gap-2">
                      <div class="flex-grow-1" style="min-width: 0;">
                        <div class="fw-bold text-truncate">${it.name}</div>
                        <div class="small text-muted text-truncate">
                          <i class="bi bi-geo-alt me-1"></i>${zoneLabel} · ${coord}
                        </div>
                        ${
                          hasBodega
                            ? `<div class="small text-success fw-semibold mt-1 text-truncate"><i class="bi bi-box-seam me-1"></i>También en: ${it.bodega}</div>`
                            : ''
                        }
                      </div>
                      <div class="d-flex align-items-center gap-2 flex-shrink-0">
                        <span class="badge rounded-pill bg-light text-dark border">${it.stock ?? 0} uds</span>
                        <button
                          type="button"
                          class="btn btn-sm btn-light border rounded-3 d-flex align-items-center justify-content-center"
                          style="width: 32px; height: 32px;"
                          data-edit-product="${it.id}"
                          title="Editar producto"
                        >
                          <i class="bi bi-pencil"></i>
                        </button>
                      </div>
                    </div>
                  </div>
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

  container.querySelector('#btn-new-product').addEventListener('click', () => {
    updateState({
      activeView: 'productForm',
      editingProductId: null
    });
  });

  container.querySelector('#btn-manage-locations')?.addEventListener('click', () => {
    updateState({ activeView: 'locationManager' });
  });

  container.querySelectorAll('[data-zone]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.locFilterZone = btn.dataset.zone;
      renderLocationsView(container, state);
    });
  });

  container.querySelectorAll('[data-edit-product]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation(); // Evita abrir locationModal al tocar el lápiz
      updateState({
        activeView: 'productForm',
        editingProductId: btn.dataset.editProduct
      });
    });
  });

  container.querySelectorAll('[data-open-loc]').forEach((card) => {
    card.addEventListener('click', () => {
      const item = state.items.find((x) => x.id === card.dataset.openLoc);
      if (item) openLocationModal(item);
    });
  });
}
