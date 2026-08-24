const jwt     = require('jsonwebtoken');
const Usuario = require('../models/usuario');
const SECRETO = 'clave-secreta-jwt';

module.exports = async (req, res, next) => {
  const authHeader = req.headers['authorization'] || '';
  const token      = authHeader.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ estado: 'ERROR', mensaje: 'No autorizado' });
  }
  try {
    const payload   = jwt.verify(token, SECRETO);
    const usuarioDB = await Usuario.buscarPorId(payload.id);
    if (!usuarioDB) {
      return res.status(401).json({ estado: 'ERROR', mensaje: 'Usuario no encontrado' });
    }
    
    // 🛡️ Verificar que la versión del token coincida con la de la BD
    if (payload.token_version !== usuarioDB.token_version) {
      return res.status(401).json({ estado: 'ERROR', mensaje: 'Token inválido, inicia sesión nuevamente' });
    }

    req.usuarioId = payload.id;
    req.usuario   = payload.usuario;
    req.rol       = payload.rol;
    next();
  } catch (err) {
    res.status(401).json({ estado: 'ERROR', mensaje: 'Token inválido o expirado' });
  }
};