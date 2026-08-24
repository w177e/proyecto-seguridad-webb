import { obtenerHistorial, eliminarSolicitud } from './api.js';

const ITEMS_POR_PAGINA = 5;
let datosGlobal  = [];
let paginaActual = 1;

export async function cargarHistorial() {
  const filtroNombre = document.getElementById('filtroNombre');
  const filtroCorreo = document.getElementById('filtroCorreo');

  await buscarYRenderizar();

  filtroNombre.oninput = async () => { paginaActual = 1; await buscarYRenderizar(); };
  filtroCorreo.oninput = async () => { paginaActual = 1; await buscarYRenderizar(); };
}

async function buscarYRenderizar() {
  const nombre = document.getElementById('filtroNombre').value;
  const correo = document.getElementById('filtroCorreo').value;

  datosGlobal = await obtenerHistorial({ nombre, correo });
  datosGlobal = datosGlobal.slice().reverse();

  renderizar();
}

function renderizar() {
  const historialDiv = document.getElementById('historial');

  const totalPaginas = Math.ceil(datosGlobal.length / ITEMS_POR_PAGINA) || 1;
  const inicio = (paginaActual - 1) * ITEMS_POR_PAGINA;
  const pagina = datosGlobal.slice(inicio, inicio + ITEMS_POR_PAGINA);

  historialDiv.innerHTML = '';

  if (pagina.length === 0) {
    historialDiv.innerHTML = "<p style='opacity:0.5'>No hay resultados</p>";
    return;
  }

  pagina.forEach(item => {
    const div = document.createElement('div');
    div.className = 'historial-item';
    div.innerHTML = `
      <div class="historial-item-header">
        <p><strong>${item.nombre} ${item.apellido}</strong></p>
        <button class="btn-eliminar" data-id="${item.id}">✕</button>
      </div>
      <p>${item.correo}</p>
      <p>${item.mensaje}</p>
      <small>${new Date(item.fecha).toLocaleString()}</small>
    `;

    div.querySelector('.btn-eliminar').onclick = async () => {
      const confirmado = confirm(`¿Eliminar la solicitud de ${item.nombre} ${item.apellido}?`);
      if (!confirmado) return;

      const resultado = await eliminarSolicitud(item.id);
      if (resultado?.estado === 'OK') {
        paginaActual = 1;
        await buscarYRenderizar();
      }
    };

    historialDiv.appendChild(div);
  });

  if (totalPaginas > 1) {
    historialDiv.innerHTML += `
      <div class="paginacion">
        <button id="btnAnterior" ${paginaActual === 1 ? 'disabled' : ''}>←</button>
        <span>Página ${paginaActual} de ${totalPaginas}</span>
        <button id="btnSiguiente" ${paginaActual === totalPaginas ? 'disabled' : ''}>→</button>
      </div>
    `;
    document.getElementById('btnAnterior').onclick = () => { paginaActual--; renderizar(); };
    document.getElementById('btnSiguiente').onclick = () => { paginaActual++; renderizar(); };
  }
}