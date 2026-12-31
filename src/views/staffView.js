import { updateState } from '../core/state.js';
import { getStaffList, addStaffMember, removeStaffMember } from '../services/staffService.js';

export async function renderStaffView(container) {
  container.innerHTML = `
    <div class="d-flex align-items-center gap-2 mb-3">
      <button
        id="st-back"
        type="button"
        class="btn btn-sm btn-light border rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
        style="width: 36px; height: 36px;"
        title="Volver"
      >
        <i class="bi bi-arrow-left"></i>
      </button>
      <h5 class="fw-bold mb-0 text-truncate">Trabajadores</h5>
    </div>

    <div class="card border-0 shadow-sm rounded-4 p-3 p-sm-4 mb-3">
      <form id="staff-form" class="d-flex flex-column gap-2">
        <div class="fw-bold small text-muted">Autorizar nuevo trabajador</div>
        <input id="st-name" type="text" class="form-control rounded-3" placeholder="Nombre del empleado" required />
        <input id="st-email" type="email" class="form-control rounded-3" placeholder="correo@ejemplo.com" required />
        <button id="st-submit" type="submit" class="btn text-white fw-bold rounded-3 mt-1" style="background:var(--purple);">
          <i class="bi bi-person-plus me-1"></i> Agregar trabajador
        </button>
      </form>
    </div>

    <div id="staff-list" class="d-flex flex-column gap-2">
      <div class="text-center text-muted small py-3">Cargando equipo...</div>
    </div>
  `;

  container.querySelector('#st-back').addEventListener('click', () => {
    updateState({ activeView: 'pos' });
  });

  const renderList = async () => {
    const listEl = container.querySelector('#staff-list');
    try {
      const staff = await getStaffList();
      if (!staff.length) {
        listEl.innerHTML = `<div class="card border-0 shadow-sm rounded-4 p-3 text-center text-muted small">Aún no has agregado trabajadores.</div>`;
        return;
      }

      listEl.innerHTML = staff
        .map(
          (m) => `
            <div class="card border-0 shadow-sm rounded-4 p-3 d-flex flex-row justify-content-between align-items-center gap-2">
              <div class="flex-grow-1" style="min-width: 0;">
                <div class="fw-bold text-truncate">${m.name || 'Empleado'}</div>
                <div class="small text-muted text-truncate">${m.email}</div>
              </div>
              <button
                type="button"
                class="btn btn-sm btn-outline-danger rounded-pill flex-shrink-0 text-nowrap"
                data-remove-staff="${m.email}"
              >
                <i class="bi bi-trash"></i> Quitar
              </button>
            </div>
          `
        )
        .join('');

      listEl.querySelectorAll('[data-remove-staff]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const email = btn.dataset.removeStaff;
          if (!confirm(`¿Quitar acceso a ${email}?`)) return;
          btn.disabled = true;
          try {
            await removeStaffMember(email);
            renderList();
          } catch (err) {
            btn.disabled = false;
            alert('No se pudo quitar: ' + err.message);
          }
        });
      });
    } catch (err) {
      listEl.innerHTML = `<div class="alert alert-danger small rounded-4">Solo el administrador puede gestionar trabajadores.</div>`;
    }
  };

  container.querySelector('#staff-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = container.querySelector('#st-submit');
    const name = container.querySelector('#st-name').value;
    const email = container.querySelector('#st-email').value;
    submitBtn.disabled = true;
    try {
      await addStaffMember(name, email);
      e.target.reset();
      renderList();
    } catch (err) {
      alert('No se pudo agregar: ' + err.message);
    } finally {
      submitBtn.disabled = false;
    }
  });

  renderList();
}
