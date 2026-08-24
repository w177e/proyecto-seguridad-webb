const Auditoria = require('../models/auditoria');

const getAll = async (req, res) => {
  try {
    // 1. Capturamos los filtros que el administrador envíe por la URL
    const { usuario, accion } = req.query;
    
    // 2. Se los pasamos a nuestro modelo actualizado
    const registros = await Auditoria.obtenerTodos({ usuario, accion });
    
    res.json(registros);
  } catch (err) {
    res.status(500).json({ estado: 'ERROR', mensaje: 'Error consultando la auditoría' });
  }
};

module.exports = { getAll };