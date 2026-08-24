module.exports = (req, res, next) => {
  if (req.rol === 'administrador') return next();
  res.status(403).json({ estado: 'ERROR', mensaje: 'Acceso restringido a administradores' });
};