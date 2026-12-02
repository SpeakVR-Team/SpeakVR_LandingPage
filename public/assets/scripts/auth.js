'use strict';
(() => {
  const key = 'speakvr-demo-session';
  function init() {
    const form = document.getElementById('auth-form');
    const welcome = document.getElementById('welcome');
    const logout = document.getElementById('logout');
    if (form) {
      form.addEventListener('submit', event => {
        event.preventDefault();
        const name = document.getElementById('name')?.value.trim() || 'Estudiante';
        try {
          sessionStorage.setItem(key, JSON.stringify({name}));
          location.assign('./app.html');
        } catch {
          document.getElementById('auth-error').textContent = 'No se pudo iniciar la sesión de prueba. Habilita el almacenamiento del navegador.';
        }
      });
    }
    if (welcome && logout) {
      let session;
      try { session = JSON.parse(sessionStorage.getItem(key)); } catch {}
      if (!session?.name) { location.replace('./login.html'); return; }
      welcome.textContent = 'Hola, ' + session.name;
      logout.addEventListener('click', () => {
        sessionStorage.removeItem(key);
        location.replace('./login.html');
      });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
})();
