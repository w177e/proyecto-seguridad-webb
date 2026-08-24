import { crearUsuario, obtenerUsuarios } from './api.js';

export async function initUsuarios() {
  await cargarListaUsuarios();

  const form = document.getElementById('formUsuario');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const usuario  = document.getElementById('nuevoUsuario').value.trim();
    const password = document.getElementById('nuevaPassword').value.trim();
    const mensajeDiv = document.getElementById('mensajeUsuario');

    const resultado = await crearUsuario({ usuario, password });

    if (resultado?.estado === 'OK') {
      mensajeDiv.style.color = '#00cfff';
      mensajeDiv.textContent = `Usuario "${resultado.usuario}" creado correctamente`;
      form.reset();
      await cargarListaUsuarios();
    } else {
      mensajeDiv.style.color = '#ff4444';
      mensajeDiv.textContent = resultado?.mensaje || 'Error al crear el usuario';
    }
  });
}

async function cargarListaUsuarios() {
  const lista    = document.getElementById('listaUsuarios');
  const usuarios = await obtenerUsuarios();

  lista.innerHTML = '';

  usuarios.forEach(u => {
    lista.innerHTML += `
      <div class="usuario-item">
        <span>${u.usuario}</span>
        <span class="usuario-rol">${u.rol}</span>
      </div>
    `;
  });
}