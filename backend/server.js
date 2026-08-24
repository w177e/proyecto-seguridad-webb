const https = require('https');
const http  = require('http');
const fs    = require('fs');
const path  = require('path');
const app   = require('./src/app');
const crearTabla = require('./src/config/initDb');

const PORT_HTTPS = 3443;
const PORT_HTTP  = 3000;

const opciones = {
  key:  fs.readFileSync(path.join(__dirname, 'certs/key.pem')),
  cert: fs.readFileSync(path.join(__dirname, 'certs/cert.pem'))
};

// Verificar/crear tabla antes de levantar el servidor
crearTabla().then(() => {
  https.createServer(opciones, app).listen(PORT_HTTPS, () => {
    console.log(`Servidor HTTPS activo en https://localhost:${PORT_HTTPS}`);
  });

  http.createServer((req, res) => {
    res.writeHead(301, { Location: `https://localhost:${PORT_HTTPS}${req.url}` });
    res.end();
  }).listen(PORT_HTTP, () => {
    console.log(`Servidor HTTP activo en http://localhost:${PORT_HTTP} → redirige a HTTPS`);
  });
});
