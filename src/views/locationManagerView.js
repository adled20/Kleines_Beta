import { state, updateState } from '../core/state.js';
import {
  saveItems,
  saveLocations,
  deleteLocationFromCloud
} from '../services/storeService.js';

const DEFAULT_ZONES = [
  'Naranja',
  'Negro',
  'Estante Izquierdo',
  'Estante Derecho',
  'Gaveta 2',
  'Gaveta 3',
  'Gaveta 4'
];

function normalizeZoneLabel(raw) {
  const val = String(raw || '').trim();
  if (!val) return '';
  const compact = val.toLowerCase().replace(/\s+/g, '');

  if (compact === 'orange') return 'Naranja';
  if (compact === 'black') return 'Negro';
  if (
    compact === 'estante_izq' ||
    compact === 'estanteizq' ||
    compact === 'estanteizquierdo'
  ) {
    return 'Estante Izquierdo';
  }
  if (
    compact === 'estante_der' ||
    compact === 'estanteder' ||
    compact === 'estantederecho'
  ) {
    return 'Estante Derecho';
  }

  // Convierte "gaveta2" / "Gaveta2" / "gaveta 2" -> "Gaveta 2"
  const gavetaMatch = compact.match(/^gaveta(\d+)$/);
  if (gavetaMatch) return `Gaveta ${gavetaMatch[1]}`;

  return val;
}

function getAllZones(items) {
  const fromState = (state.locations || []).map(normalizeZoneLabel).filter(Boolean);
  const fromItems = [];

  (items || []).forEach((it) => {
    if (it.zone) fromItems.push(normalizeZoneLabel(it.zone));
    if (it.bodega) fromItems.push(normalizeZoneLabel(it.bodega));
  });

  return [...new Set([...DEFAULT_ZONES, ...fromState, ...fromItems])];
}

function openLocationModal({ mode, oldName = '' }, onDone) {
  const isEdit = mode === 'edit';
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';

  backdrop.innerHTML = `
    <div class="modal-sheet">
      <h5 class="fw-bold mb-3">${isEdit ? 'Editar cajón / gaveta' : 'Nuevo cajón / gaveta'}</h5>
      <form id="loc-form">
        <div class="mb-3">
          <label class="form-label small fw-bold text-muted">Nombre</label>
          <input
            type="text"
            id="loc-name-input"
            class="form-control"
            placeholder="Ej: Gaveta 5, Cajón azul..."
            value="${oldName.replace(/"/g, '&quot;')}"
            required
            autocomplete="off"
          />
        </div>
        <div class="d-flex gap-2 justify-content-end mt-4">
          <button type="button" class="btn btn-light rounded-3" id="loc-cancel-btn">Cancelar</button>
          <button type="submit" class="btn btn-primary fw-bold rounded-3">
            ${isEdit ? 'Guardar cambios' : 'Crear'}
          </button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(backdrop);

  const input = backdrop.querySelector('#loc-name-input');
  input?.focus();
  input?.select();

  const close = () => backdrop.remove();

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  backdrop.querySelector('#loc-cancel-btn')?.addEventListener('click', close);

  backdrop.querySelector('#loc-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const newName = input.value.trim();
    if (!newName) return;

    await onDone(newName);
    close();
  });
}

export function renderLocationManagerView(container) {
  const items = state.items || [];
  const zones = getAllZones(items);

  container.innerHTML = `
    <div class="d-flex align-items-center justify-content-between mb-3">
      <div class="d-flex align-items-center gap-2">
        <button
          class="btn btn-light border rounded-3 d-flex align-items-center justify-content-center"
          style="width: 36px; height: 36px;"
          id="btn-back-locations"
          title="Volver"
        >
          <i class="bi bi-arrow-left"></i>
        </button>
        <div>
          <h5 class="fw-bold mb-0">Cajones y gavetas</h5>
          <small class="text-muted">${zones.length} registrados</small>
        </div>
      </div>
      <button
        class="btn btn-primary btn-sm fw-bold rounded-3 px-3 d-flex align-items-center gap-1"
        id="btn-add-location"
      >
        <i class="bi bi-plus-lg"></i> Nuevo
      </button>
    </div>

    <div class="d-flex flex-column gap-2">
      ${zones
        .map((loc) => {
          const count = items.filter((it) => {
            const z = normalizeZoneLabel(it.zone).toLowerCase();
            const b = normalizeZoneLabel(it.bodega).toLowerCase();
            const target = loc.toLowerCase();
            return z === target || b === target;
          }).length;

          return `
            <div class="card border-0 rounded-4 p-3 d-flex flex-row align-items-center justify-content-between">
              <div>
                <div class="fw-bold">${loc}</div>
                <small class="text-muted">${count} producto${count === 1 ? '' : 's'}</small>
              </div>
              <div class="d-flex gap-2">
                <button
                  type="button"
                  class="btn btn-sm btn-light border rounded-3 d-flex align-items-center justify-content-center"
                  style="width: 34px; height: 34px;"
                  data-edit-loc="${loc}"
                  title="Editar"
                >
                  <i class="bi bi-pencil"></i>
                </button>
                <button
                  type="button"
                  class="btn btn-sm btn-outline-danger rounded-3 d-flex align-items-center justify-content-center"
                  style="width: 34px; height: 34px;"
                  data-delete-loc="${loc}"
                  title="Eliminar"
                >
                  <i class="bi bi-trash"></i>
                </button>
              </div>
            </div>
          `;
        })
        .join('')}
    </div>
  `;

  // Volver a Ubicaciones
  container.querySelector('#btn-back-locations')?.addEventListener('click', () => {
    updateState({ activeView: 'locations' });
  });

  // CREAR
  container.querySelector('#btn-add-location')?.addEventListener('click', () => {
    openLocationModal({ mode: 'create' }, async (newName) => {
      if (zones.some((z) => z.toLowerCase() === newName.toLowerCase())) {
        alert('Ese cajón o gaveta ya existe.');
        return;
      }

      const nextLocations = [...new Set([...(state.locations || []), newName])];
      saveLocations(nextLocations);
      updateState({ locations: nextLocations });
    });
  });

  // EDITAR (actualiza zone y bodega en los productos que lo usan)
  container.querySelectorAll('[data-edit-loc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const oldName = btn.dataset.editLoc;

      openLocationModal({ mode: 'edit', oldName }, async (newName) => {
        if (
          newName.toLowerCase() !== oldName.toLowerCase() &&
          zones.some((z) => z.toLowerCase() === newName.toLowerCase())
        ) {
          alert('Ya existe otro cajón o gaveta con ese nombre.');
          return;
        }

        const oldLower = oldName.toLowerCase();
        const updatedItems = (state.items || []).map((it) => {
          const next = { ...it };
          if (normalizeZoneLabel(it.zone).toLowerCase() === oldLower) {
            next.zone = newName;
          }
          if (normalizeZoneLabel(it.bodega).toLowerCase() === oldLower) {
            next.bodega = newName;
          }
          return next;
        });

        const nextLocations = [
          ...new Set(
            (state.locations || [])
              .map((l) => (l.toLowerCase() === oldLower ? newName : l))
              .concat(newName)
          )
        ];

        saveItems(updatedItems);
        saveLocations(nextLocations);
        await deleteLocationFromCloud(oldName);

        updateState({ items: updatedItems, locations: nextLocations });
      });
    });
  });

  // ELIMINAR (deja los productos sin ese cajón/gaveta)
  container.querySelectorAll('[data-delete-loc]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const targetLoc = btn.dataset.deleteLoc;
      const targetLower = targetLoc.toLowerCase();

      const count = items.filter((it) => {
        const z = normalizeZoneLabel(it.zone).toLowerCase();
        const b = normalizeZoneLabel(it.bodega).toLowerCase();
        return z === targetLower || b === targetLower;
      }).length;

      const msg =
        count > 0
          ? `¿Eliminar "${targetLoc}"? Los ${count} producto(s) asociados quedarán sin esta zona asignada.`
          : `¿Eliminar "${targetLoc}"?`;

      if (!confirm(msg)) return;

      const updatedItems = (state.items || []).map((it) => {
        const next = { ...it };
        if (normalizeZoneLabel(it.zone).toLowerCase() === targetLower) {
          next.zone = '';
        }
        if (normalizeZoneLabel(it.bodega).toLowerCase() === targetLower) {
          next.bodega = '';
        }
        return next;
      });

      const nextLocations = (state.locations || []).filter(
        (l) => l.toLowerCase() !== targetLower
      );

      saveItems(updatedItems);
      saveLocations(nextLocations);
      await deleteLocationFromCloud(targetLoc);

      updateState({ items: updatedItems, locations: nextLocations });
    });
  });
}
