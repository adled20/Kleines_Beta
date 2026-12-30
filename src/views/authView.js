import { updateState } from '../core/state.js';
import { saveUser } from '../services/storeService.js';

export function renderAuthView(container, state) {
  const screen = state.authScreen || 'welcome';

  const brandHeader = `
    <div class="d-flex justify-content-center gap-2 mb-3">
      <div class="bag-box">•</div>
      <div class="bag-box">•</div>
    </div>
  `;

  if (screen === 'welcome') {
    container.innerHTML = `
      <div class="min-vh-100 d-flex flex-column justify-content-center align-items-center bg-white px-4 text-center">
        ${brandHeader}
        <h1 class="fw-black display-5 mb-4" style="color:#1E293B; line-height:1.05;">
          KLEINES<br/>PWA
        </h1>
        <div class="w-100" style="max-width:340px;">
          <button id="btn-go-login" class="btn btn-lg w-100 fw-bold text-white shadow-sm rounded-4" style="background:var(--purple);">
            COMENZAR
          </button>
        </div>
      </div>
    `;

    container.querySelector('#btn-go-login').addEventListener('click', () => {
      updateState({ authScreen: 'login' });
    });
    return;
  }

  if (screen === 'register') {
    container.innerHTML = `
      <div class="min-vh-100 d-flex flex-column justify-content-center align-items-center bg-white px-4">
        ${brandHeader}
        <h2 class="fw-bold mb-3" style="color:#1E293B;">REGISTRO</h2>
        <form id="register-form" class="w-100 d-flex flex-column gap-3" style="max-width:340px;">
          <input class="form-control form-control-lg rounded-4 bg-light border-2" type="text" name="name" placeholder="Nombre" required />
          <input class="form-control form-control-lg rounded-4 bg-light border-2" type="email" name="email" placeholder="Correo Electrónico" required />
          <input class="form-control form-control-lg rounded-4 bg-light border-2" type="password" name="password" placeholder="Contraseña" required />
          <button type="submit" class="btn btn-lg w-100 fw-bold text-white rounded-4 mt-1" style="background:var(--purple);">
            REGISTRARSE
          </button>
          <button type="button" id="btn-back-login" class="btn btn-lg w-100 fw-bold rounded-4" style="background:var(--purple-light); color:var(--purple);">
            Ya tengo cuenta
          </button>
        </form>
      </div>
    `;

    container.querySelector('#btn-back-login').addEventListener('click', () => {
      updateState({ authScreen: 'login' });
    });

    container.querySelector('#register-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const user = {
        name: fd.get('name').trim(),
        email: fd.get('email').trim()
      };
      saveUser(user);
      updateState({ user, activeView: 'pos' });
    });
    return;
  }

  // login
  container.innerHTML = `
    <div class="min-vh-100 d-flex flex-column justify-content-center align-items-center bg-white px-4">
      ${brandHeader}
      <h2 class="fw-bold mb-3" style="color:#1E293B;">INICIAR SESIÓN</h2>
      <form id="login-form" class="w-100 d-flex flex-column gap-3" style="max-width:340px;">
        <input class="form-control form-control-lg rounded-4 bg-light border-2" type="email" name="email" placeholder="Correo Electrónico" required />
        <input class="form-control form-control-lg rounded-4 bg-light border-2" type="password" name="password" placeholder="Contraseña" required />
        <button type="submit" class="btn btn-lg w-100 fw-bold text-white rounded-4 mt-1" style="background:var(--purple);">
          ENTRAR
        </button>
        <button type="button" id="btn-go-register" class="btn btn-lg w-100 fw-bold rounded-4" style="background:var(--purple-light); color:var(--purple);">
          Crear cuenta nueva
        </button>
      </form>
    </div>
  `;

  container.querySelector('#btn-go-register').addEventListener('click', () => {
    updateState({ authScreen: 'register' });
  });

  container.querySelector('#login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const email = fd.get('email').trim();
    const name = email.split('@')[0] || 'Mostrador';
    const user = { name, email };
    saveUser(user);
    updateState({ user, activeView: 'pos' });
  });
}
