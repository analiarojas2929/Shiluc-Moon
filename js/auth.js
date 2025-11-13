// js/auth.js  (NO poner <script> en este archivo)

// URL de tu API disponible para otros scripts
window.API = "http://localhost:3000";

// --- Storage del token ---
const TOKEN_KEY = "token";
function setToken(t) { localStorage.setItem(TOKEN_KEY, t); }
function getToken()  { return localStorage.getItem(TOKEN_KEY); }
function clearToken(){ localStorage.removeItem(TOKEN_KEY); }
function isLoggedIn(){ return !!getToken(); }

// --- fetch con Authorization automático si hay token ---
async function authFetch(url, options = {}) {
  const headers = { ...(options.headers || {}) };
  const token = getToken();
  if (token) headers["Authorization"] = "Bearer " + token;
  return fetch(url, { ...options, headers });
}

// --- Actualiza el botón del header (login / logout) ---
function updateAuthUI() {
  const btn = document.getElementById("authBtn");
  if (!btn) return;

  if (isLoggedIn()) {
    btn.innerHTML = '<i class="fas fa-user"></i> Cerrar sesión';
    btn.href = "#";
    btn.onclick = (e) => {
      e.preventDefault();
      clearToken();
      // refresca o redirige después de salir
      location.href = "home.html";
    };
    btn.classList.add("logout-btn");
  } else {
    btn.innerHTML = '<i class="fas fa-user"></i> Iniciar sesión';
    btn.href = "iniciar.html";
    btn.onclick = null;
    btn.classList.remove("logout-btn");
  }
}

// --- Forzar login en páginas protegidas ---
function requireAuth(redirectTo = "iniciar.html") {
  if (!isLoggedIn()) {
    const ret = encodeURIComponent(location.pathname + location.search);
    location.href = `${redirectTo}?returnUrl=${ret}`;
  }
}

window.setToken = setToken;
window.getToken = getToken;
window.clearToken = clearToken;
window.isLoggedIn = isLoggedIn;
window.authFetch = authFetch;
window.updateAuthUI = updateAuthUI;
window.requireAuth = requireAuth;

document.addEventListener("DOMContentLoaded", updateAuthUI);
