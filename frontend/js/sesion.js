const DURACION    = 30 * 60;
const AVISO_ANTES = 2 * 60;

let tiempoRestante = DURACION;
let intervalo      = null;

export async function initSesion() {
  const token  = localStorage.getItem('token');
  const sesion = await fetch('/api/sesion', {
    headers: { 'Authorization': `Bearer ${token}` }
  }).then(r => r.json());

  if (sesion.tiempoRestante) {
    const partes   = sesion.tiempoRestante.split(':');
    const minutos  = parseInt(partes[0]);
    const segundos = parseInt(partes[1]);
    tiempoRestante = (minutos * 60) + segundos;
  }

  crearModal();
  crearTimer();
  iniciarCuentaRegresiva();
}

function crearTimer() {
  const header = document.querySelector('.header');
  const timer  = document.createElement('span');
  timer.id        = 'sesionTimer';
  timer.className = 'sesion-timer';
  header.insertBefore(timer, header.querySelector('.btn-logout'));
  actualizarTimer();
}

function actualizarTimer() {
  const timer = document.getElementById('sesionTimer');
  if (!timer) return;
  const minutos  = Math.floor(tiempoRestante / 60);
  const segundos = tiempoRestante % 60;
  timer.textContent = `Sesión: ${minutos}:${segundos.toString().padStart(2, '0')}`;
  timer.className   = tiempoRestante <= AVISO_ANTES
    ? 'sesion-timer advertencia'
    : 'sesion-timer';
}

function iniciarCuentaRegresiva() {
  intervalo = setInterval(() => {
    tiempoRestante--;
    actualizarTimer();

    const modal = document.getElementById('modalSesion');
    if (modal && !modal.classList.contains('oculto')) {
      actualizarCuentaModal();
    }

    if (tiempoRestante === AVISO_ANTES) mostrarModal();
    if (tiempoRestante <= 0) {
      clearInterval(intervalo);
      cerrarSesionForzado();
    }
  }, 1000);
}

function crearModal() {
  const modal     = document.createElement('div');
  modal.id        = 'modalSesion';
  modal.className = 'modal-overlay oculto';
  modal.innerHTML = `
    <div class="modal-card">
      <h2>SESIÓN POR EXPIRAR</h2>
      <p>Tu sesión expirará en <span id="modalCuentaRegresiva"></span>.</p>
      <p>¿Deseas extender la sesión?</p>
      <div class="modal-botones">
        <button id="btnExtender" class="btn-modal-si">Sí, extender</button>
        <button id="btnCerrar"   class="btn-modal-no">No, cerrar sesión</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  document.getElementById('btnExtender').onclick = extenderSesion;
  document.getElementById('btnCerrar').onclick   = cerrarSesionForzado;
}

function mostrarModal() {
  document.getElementById('modalSesion').classList.remove('oculto');
  actualizarCuentaModal();
}

function ocultarModal() {
  document.getElementById('modalSesion').classList.add('oculto');
}

function actualizarCuentaModal() {
  const span = document.getElementById('modalCuentaRegresiva');
  if (!span) return;
  const minutos  = Math.floor(tiempoRestante / 60);
  const segundos = tiempoRestante % 60;
  span.textContent = `${minutos}:${segundos.toString().padStart(2, '0')}`;
}

async function extenderSesion() {
  const token    = localStorage.getItem('token');
  const response = await fetch('/api/sesion/extender', {
    method:  'POST',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const data = await response.json();

  if (data.estado === 'OK') {
    localStorage.setItem('token', data.token);
    tiempoRestante = DURACION;
    ocultarModal();
  }
}

async function cerrarSesionForzado() {
  clearInterval(intervalo);
  localStorage.removeItem('token');
  await fetch('/api/logout', { method: 'POST' });
  window.location.href = '/login.html';
}