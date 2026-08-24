module.exports = (err, req, res, next) => {
  // Error completo solo visible en la terminal del servidor
  console.error(`[ERROR] ${new Date().toISOString()} | ${req.method} ${req.url}`);
  console.error(err.stack);
  
  // Cliente recibe solo un mensaje genérico
  res.status(err.status || 500).json({
    estado:  'ERROR',
    mensaje: 'Ocurrió un error interno, intenta más tarde'
  });
};