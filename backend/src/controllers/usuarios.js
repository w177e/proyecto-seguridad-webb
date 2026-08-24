const Usuario = require('../models/usuario');

const getAll = async (req, res) => {
  try {
    const usuarios = await Usuario.obtenerTodos();
    res.json(usuarios);
  } catch (err) {
    res.status(500).json({ estado: 'ERROR', mensaje: 'Error consultando usuarios' });
  }
};

const create = async (req, res) => {
  const { usuario, password } = req.body;

  if (!usuario || !password) {
    return res.status(400).json({
      estado:  'ERROR',
      mensaje: 'Usuario y contraseña son obligatorios'
    });
  }

  try {
    const existe = await Usuario.buscarPorUsuario(usuario);
    if (existe) {
      return res.status(409).json({
        estado:  'ERROR',
        mensaje: 'El nombre de usuario ya existe'
      });
    }

    const nuevo = await Usuario.crear({ usuario, password });
    res.json({
      estado:  'OK',
      mensaje: 'Usuario creado correctamente',
      ...nuevo
    });
  } catch (err) {
    res.status(500).json({ estado: 'ERROR', mensaje: 'Error creando el usuario' });
  }
};

module.exports = { getAll, create };