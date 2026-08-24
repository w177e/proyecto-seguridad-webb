document.getElementById('btnLogin').addEventListener('click', async () => {
    const usuario = document.getElementById('usuario').value;
    const password = document.getElementById('password').value;
    const errorDiv = document.getElementById('error');
    
    const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuario, password })
    });
    
    const data = await response.json();
    if (data.estado === 'OK') {
        localStorage.setItem('token', data.token);
        window.location.href = '/';
    } else {
        errorDiv.textContent = data.mensaje;
    }
});