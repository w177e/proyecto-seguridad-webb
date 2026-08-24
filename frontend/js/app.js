import { initFormulario } from './formulario.js';
import { cargarHistorial } from './historial.js';
import { initSesion }      from './sesion.js';
import { initUsuarios }    from './usuarios.js';

document.addEventListener('DOMContentLoaded', async () => {

  const token = localStorage.getItem('token');

  if (!token) {
    window.location.href = '/login.html';
    return;
  }

  const sesion = await fetch('/api/sesion', {
    headers: { 'Authorization': `Bearer ${token}` }
  }).then(r => r.json());

  if (!sesion.autenticado) {
    localStorage.removeItem('token');
    window.location.href = '/login.html';
    return;
  }

  document.getElementById('bienvenida').textContent = `Bienvenido, ${sesion.usuario} (${sesion.rol})`;

  const btnHistorial = document.getElementById('btnHistorial');
  const btnUsuarios  = document.getElementById('btnUsuarios');

  if (sesion.rol !== 'administrador') {
    btnHistorial.style.display = 'none';
    btnUsuarios.style.display  = 'none';
  }

  document.getElementById('btnLogout').addEventListener('click', async () => {
    await fetch('/api/logout', {
      method:  'POST',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    localStorage.removeItem('token');
    window.location.href = '/login.html';
  });

  initSesion();
  initFormulario();

  if (sesion.rol === 'administrador') {
    initUsuarios();
  }

  const btnFormulario   = document.getElementById('btnFormulario');
  const vistaFormulario = document.getElementById('vistaFormulario');
  const vistaHistorial  = document.getElementById('vistaHistorial');
  const vistaUsuarios   = document.getElementById('vistaUsuarios');

  function mostrarVista(ruta) {
    if (ruta === '/historial' && sesion.rol !== 'administrador') {
      ruta = '/';
      history.replaceState({}, '', '/');
    }
    if (ruta === '/usuarios' && sesion.rol !== 'administrador') {
      ruta = '/';
      history.replaceState({}, '', '/');
    }

    vistaFormulario.classList.add('oculto');
    vistaHistorial.classList.add('oculto');
    vistaUsuarios.classList.add('oculto');
    btnFormulario.classList.remove('active');
    btnHistorial.classList.remove('active');
    btnUsuarios.classList.remove('active');

    if (ruta === '/historial') {
      vistaHistorial.classList.remove('oculto');
      btnHistorial.classList.add('active');
      cargarHistorial();
    } else if (ruta === '/usuarios') {
      vistaUsuarios.classList.remove('oculto');
      btnUsuarios.classList.add('active');
    } else {
      vistaFormulario.classList.remove('oculto');
      btnFormulario.classList.add('active');
    }
  }

  function navegar(ruta) {
    history.pushState({}, '', ruta);
    mostrarVista(ruta);
  }

  btnFormulario.addEventListener('click', () => navegar('/'));
  btnHistorial.addEventListener('click',  () => navegar('/historial'));
  btnUsuarios.addEventListener('click',   () => navegar('/usuarios'));

  window.addEventListener('popstate', () => mostrarVista(location.pathname));

  mostrarVista(location.pathname);
});