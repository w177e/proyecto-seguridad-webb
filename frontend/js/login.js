document.getElementById('btnLogin').addEventListener('click', async () => {
  const usuario = document.getElementById('usuario').value.trim();
  const password = document.getElementById('password').value;
  const errorDiv = document.getElementById('error');
  const boton = document.getElementById('btnLogin');

  errorDiv.textContent = '';
  boton.disabled = true;

  try {
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, password })
    });

    const data = await response.json();

    if (!response.ok || data.estado !== 'OK') {
      errorDiv.textContent = data.mensaje || 'No se pudo iniciar sesión';
      return;
    }

    localStorage.setItem('token', data.token);
    window.location.href = '/';
  } catch (error) {
    errorDiv.textContent = 'No se pudo conectar con el servidor';
  } finally {
    boton.disabled = false;
  }
});
