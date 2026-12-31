import { state, updateState } from '../core/state.js';

const ZONE_LABELS = {
  orange: { label: 'Cajón Naranja', color: 'var(--orange)', bg: 'var(--orange-bg)' },
  black: { label: 'Cajón Negro', color: '#0F172A', bg: '#E2E8F0' },
  gaveta2: { label: 'Gaveta 2 (Exclusivo)', color: 'var(--purple)', bg: 'var(--purple-light)' },
  gaveta3: { label: 'Gaveta 3 (Bodega)', color: '#0F766E', bg: '#CCFBF1' },
  gaveta4: { label: 'Gaveta 4 (Bodega)', color: '#B45309', bg: '#FEF3C7' },
  estante_izq: { label: 'Estante Izquierdo', color: '#4338CA', bg: '#E0E7FF' },
  estante_der: { label: 'Estante Derecho', color: '#4338CA', bg: '#E0E7FF' }
};

function buildShelfGrid(item) {
  const isLeft = item.zone === 'estante_izq' || item.col === 1;
  const isRight = item.zone === 'estante_der' || item.col === 2;
  const targetRow = Number(item.row) || 0;
  const rows = [1, 2, 3, 4, 5, 6, 7, 8];

  return `
    <div class="mt-3">
      <div class="small fw-bold text-muted mb-1">MAPA RÁPIDO (Estante Blanco)</div>
      <div class="d-grid gap-1 mb-1 text-center" style="grid-template-columns: 32px 1fr 1fr; font-size: 0.65rem; font-weight: 800; color: var(--text-muted);">
        <div></div>
        <div>IZQ</div>
        <div>DER</div>
      </div>
      <div class="d-flex flex-column gap-1">
        ${rows
          .map((r) => {
            const activeLeft = isLeft && targetRow === r;
            const activeRight = isRight && targetRow === r;
            return `
              <div class="d-grid gap-1 align-items-center" style="grid-template-columns: 32px 1fr 1fr;">
                <div class="text-center" style="font-size: 0.65rem; font-weight: 800; color: var(--text-muted);">F${r}</div>
                <div style="
                  height: 24px;
                  border-radius: 6px;
                  border: 1px solid ${activeLeft ? 'var(--purple)' : 'var(--border)'};
                  background: ${activeLeft ? 'var(--purple)' : '#F8FAFC'};
                  color: ${activeLeft ? '#fff' : 'var(--text-muted)'};
                  font-size: 0.62rem;
                  font-weight: 800;
                  display: grid;
                  place-items: center;
                ">
                  ${activeLeft ? `F${r}·IZQ` : ''}
                </div>
                <div style="
                  height: 24px;
                  border-radius: 6px;
                  border: 1px solid ${activeRight ? 'var(--purple)' : 'var(--border)'};
                  background: ${activeRight ? 'var(--purple)' : '#F8FAFC'};
                  color: ${activeRight ? '#fff' : 'var(--text-muted)'};
                  font-size: 0.62rem;
                  font-weight: 800;
                  display: grid;
                  place-items: center;
                ">
                  ${activeRight ? `F${r}·DER` : ''}
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    </div>
  `;
}

function buildMiniGrid(item) {
  if (item.zone === 'estante_izq' || item.zone === 'estante_der') {
    return buildShelfGrid(item);
  }
  if (item.zone !== 'orange' && item.zone !== 'black') return '';

  const isOrangeSmall = item.zone === 'orange' && item.size === 'small';
  const isOrangeLarge = item.zone === 'orange' && item.size === 'large';

  const rows = isOrangeSmall ? [1, 2, 3, 4, 5] : isOrangeLarge ? [6, 7, 8] : [1, 2, 3, 4, 5, 6, 7, 8];
  const cols = isOrangeSmall ? 6 : isOrangeLarge ? 3 : 8;

  const cells = [];
  for (const r of rows) {
    for (let c = 1; c <= cols; c++) {
      const isTarget = item.row === r && item.col === c;
      cells.push(`
        <div style="
          height: 24px;
          border-radius: 6px;
          border: 1px solid ${isTarget ? 'var(--purple)' : 'var(--border)'};
          background: ${isTarget ? 'var(--purple)' : '#F8FAFC'};
          color: ${isTarget ? '#fff' : 'var(--text-muted)'};
          font-size: 0.62rem;
          font-weight: 800;
          display: grid;
          place-items: center;
        ">
          ${isTarget ? `F${r}·C${c}` : ''}
        </div>
      `);
    }
  }

  return `
    <div class="mt-3">
      <div class="small fw-bold text-muted mb-1">MAPA RÁPIDO (${ZONE_LABELS[item.zone].label})</div>
      <div style="display:grid; grid-template-columns: repeat(${cols}, 1fr); gap:4px;">
        ${cells.join('')}
      </div>
    </div>
  `;
}

export function openLocationModal(item) {
  const root = document.getElementById('modal-root');
  if (!root || !item) return;

  const zoneInfo = ZONE_LABELS[item.zone] || {
    label: item.zone || 'Sin zona',
    color: 'var(--text)',
    bg: '#E2E8F0'
  };
  const coord = item.row && item.col ? `Fila ${item.row} · Columna ${item.col}` : 'Sin coordenada de matriz';
  const formatCOP = (n) => '$' + Number(n || 0).toLocaleString('es-CO');

  root.innerHTML = `
    <div class="modal-backdrop" id="loc-backdrop">
      <div class="modal-sheet">
        <div class="d-flex justify-content-between align-items-start mb-2">
          <div>
            <h5 class="fw-bold mb-0">${item.name}</h5>
            <div class="small fw-bold" style="color:var(--purple);">${formatCOP(item.price)}</div>
          </div>
          <button type="button" class="btn-close" id="loc-close"></button>
        </div>

        <div class="p-3 rounded-4 mb-2" style="background:${zoneInfo.bg}; color:${zoneInfo.color};">
          <div class="small fw-bold text-uppercase opacity-75">Ubicación principal</div>
          <div class="fs-5 fw-black"><i class="bi bi-geo-alt-fill me-1"></i>${zoneInfo.label}</div>
          <div class="fw-bold small mt-1">${coord}</div>
        </div>

        <div class="d-flex gap-2 flex-wrap mb-2">
          <span class="tag tag-bodega">Stock: ${item.stock ?? 0} uds</span>
          ${
            item.bodega
              ? `<span class="tag tag-green"><i class="bi bi-box-seam me-1"></i>Respaldo: ${item.bodega}</span>`
              : `<span class="tag tag-black">Sin bodega asignada</span>`
          }
        </div>

        ${buildMiniGrid(item)}

        <div class="d-flex gap-2 mt-4">
          <button id="loc-add-cart" type="button" class="btn btn-lg fw-bold text-white flex-fill rounded-3" style="background:var(--purple);">
            <i class="bi bi-cart-plus me-1"></i>Agregar al carrito
          </button>
          <button id="loc-done" type="button" class="btn btn-lg fw-bold rounded-3" style="background:#E2E8F0; color:var(--text);">
            Cerrar
          </button>
        </div>
      </div>
    </div>
  `;

  const close = () => (root.innerHTML = '');
  root.querySelector('#loc-close').addEventListener('click', close);
  root.querySelector('#loc-done').addEventListener('click', close);
  root.querySelector('#loc-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'loc-backdrop') close();
  });

  root.querySelector('#loc-add-cart').addEventListener('click', () => {
    const step = state.x10Mode ? 10 : 1;
    const exists = state.cart.find((c) => c.id === item.id);
    const nextCart = exists
      ? state.cart.map((c) => (c.id === item.id ? { ...c, qty: c.qty + step } : c))
      : [...state.cart, { id: item.id, name: item.name, price: item.price, qty: step }];
    updateState({ cart: nextCart });
    close();
  });
}
