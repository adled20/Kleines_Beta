import { state, updateState } from '../core/state.js';
import { saveItems, deleteItemFromCloud } from '../services/storeService.js';

const DEFAULT_ZONES = [
  { id: 'orange', label: 'Cajón Naranja' },
  { id: 'black', label: 'Cajón Negro' },
  { id: 'estante_izq', label: 'Estante Izquierdo' },
  { id: 'estante_der', label: 'Estante Derecho' },
  { id: 'gaveta2', label: 'Gaveta 2' },
  { id: 'gaveta3', label: 'Gaveta 3' },
  { id: 'gaveta4', label: 'Gaveta 4' }
];

function getFormZones(currentState) {
  const custom = Array.isArray(currentState.locations) ? currentState.locations : [];
  const merged = [...DEFAULT_ZONES];

  custom.forEach((z) => {
    const label = typeof z === 'string' ? z.trim() : (z.label || z.name || z.id || '').trim();
    const id = typeof z === 'string' ? label : (z.id || z.key || label);
    if (!id) return;

    const exists = merged.some(
      (m) => m.id.toLowerCase() === id.toLowerCase() || m.label.toLowerCase() === label.toLowerCase()
    );
    if (!exists) {
      merged.push({ id, label });
    }
  });

  return merged;
}


export function renderProductFormView(container, currentState) {
  const editingId = currentState.editingProductId || null;
  const item = editingId
    ? currentState.items.find((x) => x.id === editingId) || null
    : null;
  const isEdit = Boolean(item);
  const zones = getFormZones(currentState);

  container.innerHTML = `
    <div class="d-flex align-items-center gap-2 mb-3">
      <button
        id="pf-back"
        type="button"
        class="btn btn-sm btn-light border rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
        style="width: 36px; height: 36px;"
        title="Volver"
      >
        <i class="bi bi-arrow-left"></i>
      </button>
      <h5 class="fw-bold mb-0 text-truncate">${isEdit ? 'Editar producto' : 'Nuevo producto'}</h5>
    </div>

    <div class="card border-0 shadow-sm rounded-4 p-3 p-sm-4">
      <form id="product-form" class="d-flex flex-column gap-3">
        <div>
          <label class="form-label small fw-bold text-muted mb-1">Nombre del producto *</label>
          <input
            id="pf-name"
            type="text"
            class="form-control form-control-lg rounded-3"
            placeholder="Ej: Congestex"
            value="${item?.name || ''}"
            required
          />
        </div>

        <div class="row g-2">
          <div class="col-6 col-sm-4">
            <label class="form-label small fw-bold text-muted mb-1">Precio ($)</label>
            <input
              id="pf-price"
              type="number"
              min="0"
              class="form-control rounded-3"
              value="${item?.price ?? 0}"
              required
            />
          </div>
          <div class="col-6 col-sm-4">
            <label class="form-label small fw-bold text-muted mb-1">Stock</label>
            <input
              id="pf-stock"
              type="number"
              min="0"
              class="form-control rounded-3"
              value="${item?.stock ?? 0}"
              required
            />
          </div>
          <div class="col-12 col-sm-4">
            <label class="form-label small fw-bold text-muted mb-1">Stock mín.</label>
            <input
              id="pf-min-stock"
              type="number"
              min="0"
              class="form-control rounded-3"
              value="${item?.minStock ?? 3}"
            />
          </div>
        </div>

        <div class="row g-2">
          <div class="col-12 col-sm-6">
            <label class="form-label small fw-bold text-muted mb-1">Zona principal</label>
            <select id="pf-zone" class="form-select rounded-3">
              ${zones
                .map(
                  (z) =>
                    `<option value="${z.id}" ${item?.zone === z.id ? 'selected' : ''}>${z.label}</option>`
                )
                .join('')}
            </select>
          </div>
          <div class="col-12 col-sm-6">
            <label class="form-label small fw-bold text-muted mb-1">También en (bodega)</label>
            <select id="pf-bodega" class="form-select rounded-3">
              <option value="" ${!item?.bodega ? 'selected' : ''}>Ninguna</option>
              ${zones
                .map(
                  (z) =>
                    `<option value="${z.label}" ${item?.bodega === z.label ? 'selected' : ''}>${z.label}</option>`
                )
                .join('')}
            </select>
          </div>
        </div>

        <div class="row g-2">
          <div class="col-6">
            <label class="form-label small fw-bold text-muted mb-1">Tamaño espacio</label>
            <select id="pf-size" class="form-select rounded-3">
              <option value="small" ${(item?.size || 'small') === 'small' ? 'selected' : ''}>Pequeño (small)</option>
              <option value="large" ${item?.size === 'large' ? 'selected' : ''}>Grande (large)</option>
              <option value="gaveta" ${item?.size === 'gaveta' ? 'selected' : ''}>Gaveta (gaveta)</option>
            </select>
          </div>
          <div class="col-6">
            <label class="form-label small fw-bold text-muted mb-1">Estado</label>
            <select id="pf-status" class="form-select rounded-3">
              <option value="ok" ${(item?.status || 'ok') === 'ok' ? 'selected' : ''}>Activo (ok)</option>
              <option value="unlabeled" ${item?.status === 'unlabeled' ? 'selected' : ''}>Sin etiqueta</option>
              <option value="empty" ${item?.status === 'empty' ? 'selected' : ''}>Vacío</option>
            </select>
          </div>
        </div>

        <div class="row g-2">
          <div class="col-6">
            <label class="form-label small fw-bold text-muted mb-1">Fila (opcional)</label>
            <input
              id="pf-row"
              type="number"
              min="1"
              class="form-control rounded-3"
              placeholder="1-8"
              value="${item?.row ?? ''}"
            />
          </div>
          <div class="col-6">
            <label class="form-label small fw-bold text-muted mb-1">Columna (opcional)</label>
            <input
              id="pf-col"
              type="number"
              min="1"
              class="form-control rounded-3"
              placeholder="1-8"
              value="${item?.col ?? ''}"
            />
          </div>
        </div>

        <div>
          <label class="form-label small fw-bold text-muted mb-1">Etiquetas (separadas por coma)</label>
          <input
            id="pf-tags"
            type="text"
            class="form-control rounded-3"
            placeholder="dolor, gripa, fiebre"
            value="${(item?.tags || []).join(', ')}"
          />
        </div>

        <div class="d-flex flex-column gap-2 mt-2">
          <button
            type="submit"
            class="btn btn-lg w-100 text-white fw-bold rounded-4"
            style="background:var(--purple);"
          >
            ${isEdit ? 'Guardar cambios' : 'Crear producto'}
          </button>

          ${
            isEdit
              ? `
                <button
                  type="button"
                  id="pf-delete"
                  class="btn btn-outline-danger w-100 fw-bold rounded-4"
                >
                  <i class="bi bi-trash me-1"></i> Eliminar producto
                </button>
              `
              : ''
          }
        </div>
      </form>
    </div>
  `;

  const goBack = () => {
    updateState({
      activeView: 'locations',
      editingProductId: null
    });
  };

  container.querySelector('#pf-back').addEventListener('click', goBack);

  container.querySelector('#product-form').addEventListener('submit', (e) => {
    e.preventDefault();

    const name = container.querySelector('#pf-name').value.trim();
    const price = parseInt(container.querySelector('#pf-price').value, 10) || 0;
    const stock = parseInt(container.querySelector('#pf-stock').value, 10) || 0;
    const minStock = parseInt(container.querySelector('#pf-min-stock').value, 10) || 0;
    const zone = container.querySelector('#pf-zone').value;
    const bodega = container.querySelector('#pf-bodega').value || null;
    const size = container.querySelector('#pf-size').value;
    const status = container.querySelector('#pf-status').value;
    const rowVal = container.querySelector('#pf-row').value;
    const colVal = container.querySelector('#pf-col').value;
    const tagsRaw = container.querySelector('#pf-tags').value;

    const productData = {
      id: isEdit ? item.id : `p-${Date.now()}`,
      name,
      price,
      stock,
      minStock,
      zone,
      row: rowVal ? parseInt(rowVal, 10) : null,
      col: colVal ? parseInt(colVal, 10) : null,
      size,
      bodega,
      tags: tagsRaw
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean),
      status
    };

    const nextItems = isEdit
      ? state.items.map((x) => (x.id === item.id ? productData : x))
      : [productData, ...state.items];

    saveItems(nextItems);
    updateState({
      items: nextItems,
      activeView: 'locations',
      editingProductId: null
    });
  });

  container.querySelector('#pf-delete')?.addEventListener('click', async () => {
    if (!confirm(`¿Seguro que quieres eliminar "${item.name}" del inventario?`)) return;

    const nextItems = state.items.filter((x) => x.id !== item.id);
    saveItems(nextItems);
    await deleteItemFromCloud(item.id);
    updateState({
      items: nextItems,
      activeView: 'locations',
      editingProductId: null
    });
  });
}
