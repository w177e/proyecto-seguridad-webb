function getToken() {
  return localStorage.getItem('token') || '';
}

export async function enviarSolicitud(data, formatoEnvio = 'json', formatoRespuesta = 'json') {
  const headers = { 'Authorization': `Bearer ${getToken()}` };
  let body;

  if (formatoEnvio === 'xml') {
    headers['Content-Type'] = 'application/xml';
    body = `<solicitud>
  <nombre>${data.nombre}</nombre>
  <apellido>${data.apellido}</apellido>
  <correo>${data.correo}</correo>
  <mensaje>${data.mensaje}</mensaje>
</solicitud>`;
  } else {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(data);
  }

  headers['Accept'] = formatoRespuesta === 'xml' ? 'application/xml' : 'application/json';

  const response = await fetch('/api/solicitudes', { method: 'POST', headers, body });

  if (response.status === 401) {
    localStorage.removeItem('token');
    window.location.href = '/login.html';
    return;
  }

  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/xml')) {
    const texto = await response.text();
    return { _xml: texto };
  }

  return await response.json();
}

export async function obtenerHistorial({ nombre = '', correo = '' } = {}) {
  const params = new URLSearchParams();
  if (nombre) params.append('nombre', nombre);
  if (correo) params.append('correo', correo);
  const query = params.toString() ? `?${params.toString()}` : '';

  const response = await fetch(`/api/solicitudes${query}`, {
    headers: { 'Authorization': `Bearer ${getToken()}` }
  });

  if (response.status === 401) {
    localStorage.removeItem('token');
    window.location.href = '/login.html';
    return [];
  }

  return await response.json();
}

export async function eliminarSolicitud(id) {
  const response = await fetch(`/api/solicitudes/${id}`, {
    method:  'DELETE',
    headers: { 'Authorization': `Bearer ${getToken()}` }
  });

  if (response.status === 401) {
    localStorage.removeItem('token');
    window.location.href = '/login.html';
    return;
  }

  return await response.json();
}

export async function crearUsuario({ usuario, password }) {
  const response = await fetch('/api/usuarios', {
    method:  'POST',
    headers: {
      'Content-Type':  'application/json',
      'Authorization': `Bearer ${getToken()}`
    },
    body: JSON.stringify({ usuario, password })
  });

  if (response.status === 401) {
    localStorage.removeItem('token');
    window.location.href = '/login.html';
    return;
  }

  return await response.json();
}

export async function obtenerUsuarios() {
  const response = await fetch('/api/usuarios', {
    headers: { 'Authorization': `Bearer ${getToken()}` }
  });

  if (response.status === 401) {
    localStorage.removeItem('token');
    window.location.href = '/login.html';
    return [];
  }

  return await response.json();
}