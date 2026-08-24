import { enviarSolicitud } from './api.js';

export function initFormulario() {
  const formulario   = document.getElementById('formulario');
  const respuestaDiv = document.getElementById('respuesta');

  formulario.addEventListener('submit', async (e) => {
    e.preventDefault();

    const data = {
      nombre:   document.getElementById('nombre').value,
      apellido: document.getElementById('apellido').value,
      correo:   document.getElementById('correo').value,
      mensaje:  document.getElementById('mensaje').value
    };

    const formatoEnvio     = document.getElementById('formatoEnvio').value;
    const formatoRespuesta = document.getElementById('formatoRespuesta').value;

    const respuesta = await enviarSolicitud(data, formatoEnvio, formatoRespuesta);

    // Si la respuesta es XML la mostramos como texto formateado
    if (respuesta._xml) {
      respuestaDiv.innerHTML = `<pre class="xml-respuesta">${escaparHTML(respuesta._xml)}</pre>`;
    } else {
      respuestaDiv.innerHTML = `
        <p><strong>Estado:</strong> ${respuesta.estado}</p>
        <p><strong>Nombre:</strong> ${respuesta.nombre}</p>
        <p><strong>Apellido:</strong> ${respuesta.apellido}</p>
        <p><strong>Correo:</strong> ${respuesta.correo}</p>
        <p><strong>Mensaje:</strong> ${respuesta.mensaje}</p>
        <p><strong>Fecha:</strong> ${respuesta.fecha}</p>
      `;
    }

    formulario.reset();
  });
}

// Evita que el XML se interprete como HTML en el navegador
function escaparHTML(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
