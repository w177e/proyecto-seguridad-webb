const jwt      = require('jsonwebtoken');
const bcrypt   = require('bcrypt');
const Usuario  = require('../models/usuario');
const Auditoria = require('../models/auditoria'); // <--- 1. IMPORTAMOS EL DETECTIVE
const SECRETO  = 'clave-secreta-jwt';
const DURACION = '30m';

const login = async (req, res) => {
  const { usuario, password } = req.body;
  const ip = req.ip; // <--- Capturamos la IP del usuario
  
  try {
    const usuarioDB = await Usuario.buscarPorUsuario(usuario);
    
    if (!usuarioDB) {
      // <--- REGISTRO DE FALLO
      await Auditoria.registrar({
        usuario,
        accion:  'LOGIN_FALLIDO',
        detalle: 'Usuario no encontrado',
        ip
      });
      return res.status(401).json({ estado: 'ERROR', mensaje: 'Credenciales incorrectas' });
    }
    
    const passwordValida = await bcrypt.compare(password, usuarioDB.password);
    
    if (!passwordValida) {
      // <--- REGISTRO DE FALLO
      await Auditoria.registrar({
        usuario,
        accion:  'LOGIN_FALLIDO',
        detalle: 'Contraseña incorrecta',
        ip
      });
      return res.status(401).json({ estado: 'ERROR', mensaje: 'Credenciales incorrectas' });
    }
    
    const ahora  = new Date();
    const expira = new Date(ahora.getTime() + 30 * 60 * 1000);
    
    const token = jwt.sign(
      {
        id:            usuarioDB.id,
        usuario:       usuarioDB.usuario,
        rol:           usuarioDB.rol,
        token_version: usuarioDB.token_version
      },
      SECRETO,
      { expiresIn: DURACION }
    );
    
    // <--- REGISTRO DE ÉXITO
    await Auditoria.registrar({
      usuario:  usuarioDB.usuario,
      accion:   'LOGIN_EXITOSO',
      detalle:  `Rol: ${usuarioDB.rol}`,
      ip
    });
    
    res.json({
      estado:  'OK',
      mensaje: 'Sesión iniciada',
      token,
      usuario: usuarioDB.usuario,
      rol:     usuarioDB.rol,
      inicio:  ahora.toLocaleString(),
      expira:  expira.toLocaleString()
    });
  } catch (err) {
    res.status(500).json({ estado: 'ERROR', mensaje: 'Error al iniciar sesión' });
  }
};

const logout = async (req, res) => {
  try {
    await Usuario.incrementarVersion(req.usuarioId);
    
    // <--- REGISTRO DE LOGOUT
    await Auditoria.registrar({
      usuario: req.usuario,
      accion:  'LOGOUT',
      detalle: 'Sesión cerrada correctamente',
      ip:      req.ip
    });
    
    res.json({ estado: 'OK', mensaje: 'Sesión cerrada' });
  } catch (err) {
    res.status(500).json({ estado: 'ERROR', mensaje: 'Error al cerrar sesión' });
  }
};

const verificar = (req, res) => {
  const authHeader = req.headers['authorization'] || '';
  const token      = authHeader.replace('Bearer ', '');
  if (!token) return res.json({ autenticado: false });
  try {
    const payload    = jwt.verify(token, SECRETO);
    const ahora      = Date.now();
    const expiraEn   = payload.exp * 1000;
    const restanteMs = expiraEn - ahora;
    const minutos    = Math.floor(restanteMs / 1000 / 60);
    const segundos   = Math.floor((restanteMs / 1000) % 60);
    res.json({
      autenticado:    true,
      usuario:        payload.usuario,
      rol:            payload.rol,
      expira:         new Date(expiraEn).toLocaleString(),
      tiempoRestante: `${minutos}:${segundos.toString().padStart(2, '0')}`
    });
  } catch (err) {
    res.json({ autenticado: false });
  }
};

const extender = async (req, res) => {
  const authHeader = req.headers['authorization'] || '';
  const token      = authHeader.replace('Bearer ', '');
  if (!token) return res.status(401).json({ estado: 'ERROR', mensaje: 'No autorizado' });
  try {
    const payload   = jwt.verify(token, SECRETO);
    const usuarioDB = await Usuario.buscarPorId(payload.id);
    const nuevoToken = jwt.sign(
      {
        id:            usuarioDB.id,
        usuario:       usuarioDB.usuario,
        rol:           usuarioDB.rol,
        token_version: usuarioDB.token_version
      },
      SECRETO,
      { expiresIn: DURACION }
    );
    const expira = new Date(Date.now() + 30 * 60 * 1000);
    
    // <--- REGISTRO DE EXTENSIÓN DE SESIÓN
    await Auditoria.registrar({
      usuario: usuarioDB.usuario,
      accion:  'SESION_EXTENDIDA',
      detalle: `Nueva expiración: ${expira.toLocaleString()}`,
      ip:      req.ip
    });
    
    res.json({
      estado:  'OK',
      mensaje: 'Sesión extendida',
      token:   nuevoToken,
      expira:  expira.toLocaleString()
    });
  } catch (err) {
    res.status(401).json({ estado: 'ERROR', mensaje: 'Token inválido' });
  }
};

module.exports = { login, logout, verificar, extender };