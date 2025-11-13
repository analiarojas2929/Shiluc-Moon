// auth/auth.js — modal logic and login flow (uses window.setToken, window.updateAuthUI, window.API)
document.addEventListener('DOMContentLoaded', () => {
  const authBtn = document.getElementById('authBtn');
  const loginModal = document.getElementById('loginModal');
  const regModal = document.getElementById('registerModal');
  
  const loginOverlay = loginModal?.querySelector('.modal-overlay');
  const loginCloseEls = loginModal?.querySelectorAll('[data-close]');
  const loginForm = document.getElementById('modalLoginForm');
  const loginErrorsEl = document.getElementById('modalLoginErrors');

  const regOverlay = regModal?.querySelector('.modal-overlay');
  const regCloseEls = regModal?.querySelectorAll('[data-close]');
  const regForm = document.getElementById('modalRegisterForm');
  const regErrors = document.getElementById('modalRegErrors');

  if (!authBtn || !loginModal) return;

  function openLoginModal(){
    loginModal.removeAttribute('aria-hidden');
    regModal?.setAttribute('aria-hidden', 'true'); // cierra registro si está abierto
    loginErrorsEl.style.display = 'none';
    loginErrorsEl.textContent = '';
    const first = loginModal.querySelector('input');
    setTimeout(()=> first?.focus(), 50);
    document.body.style.overflow = 'hidden';
  }
  function closeLoginModal(){
    loginModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function openRegisterModal(){
    regModal.removeAttribute('aria-hidden');
    loginModal?.setAttribute('aria-hidden', 'true'); // cierra login si está abierto
    regErrors.style.display = 'none';
    regErrors.textContent = '';
    const first = regModal.querySelector('input');
    setTimeout(()=> first?.focus(), 50);
    document.body.style.overflow = 'hidden';
  }
  function closeRegisterModal(){
    regModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  // Click en el botón del header: si está logueado, dejar que updateAuthUI maneje (logout),
  // si no está logueado, abrir modal y prevenir navegación a iniciar.html
  authBtn.addEventListener('click', (e) => {
    // if anchor with href to iniciar.html and not logged in, open modal
    if (!window.isLoggedIn()){
      e.preventDefault();
      openLoginModal();
    }
    // else: let updateAuthUI's onclick (logout) run
  });

  loginOverlay?.addEventListener('click', closeLoginModal);
  loginCloseEls?.forEach(el => el.addEventListener('click', closeLoginModal));

  regOverlay?.addEventListener('click', closeRegisterModal);
  regCloseEls?.forEach(el => el.addEventListener('click', closeRegisterModal));

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (loginModal.getAttribute('aria-hidden') !== 'true') closeLoginModal();
      if (regModal?.getAttribute('aria-hidden') !== 'true') closeRegisterModal();
    }
  });

  function showLoginError(msg){
    loginErrorsEl.textContent = '• ' + msg;
    loginErrorsEl.style.display = 'block';
  }

  // Intercept links to open modals instead of navigating
  document.addEventListener('click', (e) => {
    const target = e.target.closest('a');
    if (!target) return;
    
    // Abrir modal de registro si el link apunta a /registro.html
    if (target.getAttribute('href') === '/registro.html') {
      e.preventDefault();
      openRegisterModal();
    }
    // Abrir modal de login si el link apunta a /iniciar.html
    if (target.getAttribute('href') === '/iniciar.html') {
      e.preventDefault();
      openLoginModal();
    }
  });

  // Toggle password visibility
  document.addEventListener('click', (e) => {
    const toggle = e.target.closest('.toggle-password');
    if (toggle) {
      const targetId = toggle.getAttribute('data-target');
      const input = document.getElementById(targetId);
      if (input) {
        if (input.type === 'password') {
          input.type = 'text';
          toggle.classList.add('active');
          // Cambiar a icono de ojo cerrado (slash)
          toggle.innerHTML = `
            <svg class="eye-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
              <line x1="1" y1="1" x2="23" y2="23"></line>
            </svg>
          `;
        } else {
          input.type = 'password';
          toggle.classList.remove('active');
          // Cambiar a icono de ojo abierto
          toggle.innerHTML = `
            <svg class="eye-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
              <circle cx="12" cy="12" r="3"></circle>
            </svg>
          `;
        }
      }
    }
  });

  loginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginErrorsEl.style.display = 'none';
    loginErrorsEl.textContent = '';

    const email = loginForm.email.value.trim();
    const password = loginForm.password.value;
    if (!email || !password) return showLoginError('Completa ambos campos.');

    try {
      const res = await fetch(`${window.API}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) return showLoginError(data.message || 'Credenciales incorrectas.');

      // guardar token y actualizar UI
      if (data.token) {
        window.setToken(data.token);
        window.updateAuthUI?.();
        closeLoginModal();
      } else {
        showLoginError('Respuesta inválida del servidor.');
      }
    } catch (err) {
      console.error(err);
      showLoginError('Error de red. Intenta más tarde.');
    }
  });
  
  // --- Registro en modal ---
  if (regForm) {
    regForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      regErrors.style.display = 'none';
      regErrors.textContent = '';

      const name = regForm.name.value.trim();
      const email = regForm.email.value.trim();
      const password = regForm.password.value;
      const confirm = regForm.confirm.value;

      const errors = [];
      if (!name) errors.push('El nombre es obligatorio.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('Ingresa un correo válido.');
      if (password.length < 8) errors.push('La contraseña debe tener al menos 8 caracteres.');
      if (password !== confirm) errors.push('Las contraseñas no coinciden.');

      if (errors.length) return (regErrors.innerHTML = errors.map(m => `<div>• ${m}</div>`).join(''), regErrors.style.display = 'block');

      try {
        const res = await fetch(`${window.API}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password })
        });
        const data = await res.json();
        if (!res.ok) return (regErrors.textContent = data.message || 'No se pudo registrar.', regErrors.style.display = 'block');

        // registrar y loguear
        if (data.token) {
          window.setToken(data.token);
          window.updateAuthUI?.();
          closeRegisterModal();
        } else {
          regErrors.textContent = 'Respuesta inválida del servidor.';
          regErrors.style.display = 'block';
        }
      } catch (err) {
        console.error(err);
        regErrors.textContent = 'Error de red. Intenta más tarde.';
        regErrors.style.display = 'block';
      }
    });
  }
});
