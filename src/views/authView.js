import { loginWithEmail, registerWithEmail } from '../services/authService.js';

export function renderAuthView(container) {
  let isRegister = false;

  function render() {
    container.innerHTML = `
      <div class="d-flex align-items-center justify-content-center min-vh-100 p-3">
        <div class="card border-0 shadow-lg rounded-4 p-4 w-100" style="max-width: 400px;">
          <div class="text-center mb-4">
            <div class="fs-2 fw-black" style="color:var(--purple);">Kleines</div>
            <div class="small text-muted">${isRegister ? 'Crea tu cuenta' : 'Inicia sesión en tu tienda'}</div>
          </div>

          <div id="auth-error" class="alert alert-danger small py-2 d-none rounded-3"></div>

          <form id="auth-form">
            ${
              isRegister
                ? `
                  <div class="mb-3">
                    <label class="form-label small fw-bold text-muted">Nombre completo</label>
                    <input id="auth-name" type="text" class="form-control form-control-lg rounded-3" placeholder="Ej: Javier Doria" required />
                  </div>
                `
                : ''
            }
            <div class="mb-3">
              <label class="form-label small fw-bold text-muted">Correo electrónico</label>
              <input id="auth-email" type="email" class="form-control form-control-lg rounded-3" placeholder="correo@ejemplo.com" required />
            </div>
            <div class="mb-3">
              <label class="form-label small fw-bold text-muted">Contraseña</label>
              <input id="auth-pass" type="password" class="form-control form-control-lg rounded-3" placeholder="Mínimo 6 caracteres" minlength="6" required />
            </div>

            <button id="auth-submit" type="submit" class="btn btn-lg w-100 fw-bold text-white rounded-4 mt-2" style="background:var(--purple);">
              ${isRegister ? 'REGISTRARME' : 'ENTRAR'}
            </button>
          </form>

          <button id="auth-toggle" type="button" class="btn btn-link btn-sm mt-3 text-decoration-none fw-bold" style="color:var(--purple);">
            ${isRegister ? '¿Ya tienes cuenta? Inicia sesión' : 'Crear cuenta nueva'}
          </button>
        </div>
      </div>
    `;

    const form = container.querySelector('#auth-form');
    const errBox = container.querySelector('#auth-error');
    const submitBtn = container.querySelector('#auth-submit');

    container.querySelector('#auth-toggle').addEventListener('click', () => {
      isRegister = !isRegister;
      render();
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      errBox.classList.add('d-none');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Cargando...';

      const email = container.querySelector('#auth-email').value.trim();
      const pass = container.querySelector('#auth-pass').value;
      const name = container.querySelector('#auth-name')?.value.trim() || '';

      try {
        if (isRegister) {
          await registerWithEmail(name, email, pass);
        } else {
          await loginWithEmail(email, pass);
        }
        // No hace falta redirigir aquí: listenAuthState en main.js se encarga automáticamente
      } catch (err) {
        console.error(err);
        let msg = 'No se pudo iniciar sesión. Verifica tus datos.';
        if (err.code === 'auth/invalid-credential') msg = 'Correo o contraseña incorrectos.';
        if (err.code === 'auth/email-already-in-use') msg = 'Ese correo ya está registrado.';
        if (err.code === 'auth/weak-password') msg = 'La contraseña debe tener al menos 6 caracteres.';
        errBox.textContent = msg;
        errBox.classList.remove('d-none');
        submitBtn.disabled = false;
        submitBtn.textContent = isRegister ? 'REGISTRARME' : 'ENTRAR';
      }
    });
  }

  render();
}
