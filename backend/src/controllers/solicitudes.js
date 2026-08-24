const Solicitud  = require('../models/solicitud');
const Auditoria  = require('../models/auditoria'); // <--- 1. IMPORTAMOS EL DETECTIVE
const { responder } = require('../utils/responder');

const getAll = async (req, res) => {
  try {
    const { nombre, correo } = req.query;
    const resultado = await Solicitud.obtenerTodos({ nombre, correo });
    responder(res, resultado, 'solicitudes', 'solicitud');
  } catch (err) {
    res.status(500).json({ estado: 'ERROR', mensaje: 'Error consultando la base de datos' });
  }
};

const create = async (req, res) => {
  try {
    if (!Solicitud.validar(req.body)) {
      return responder(res,
        { estado: 'ERROR', mensaje: 'Todos los campos son obligatorios' },
        'respuesta', 'respuesta'
      );
    }
    const nuevaSolicitud = await Solicitud.crear(req.body);
    
    // <--- 2. REGISTRO DE CREACIÓN
    await Auditoria.registrar({
      usuario: req.usuario,
      accion:  'CREAR_SOLICITUD',
      detalle: `ID: ${nuevaSolicitud.id} | Nombre: ${nuevaSolicitud.nombre} ${nuevaSolicitud.apellido}`,
      ip:      req.ip
    });
    
    responder(res, { estado: 'OK', ...nuevaSolicitud }, 'respuesta', 'respuesta');
  } catch (err) {
    res.status(500).json({ estado: 'ERROR', mensaje: 'Error guardando en la base de datos' });
  }
};

const remove = async (req, res) => {
  try {
    const { id } = req.params;
    const eliminada = await Solicitud.eliminar(id);

    if (!eliminada) {
      return res.status(404).json({ estado: 'ERROR', mensaje: 'Solicitud no encontrada' });
    }
    
    // <--- 3. REGISTRO DE ELIMINACIÓN
    await Auditoria.registrar({
      usuario: req.usuario,
      accion:  'ELIMINAR_SOLICITUD',
      detalle: `ID: ${id} | Nombre: ${eliminada.nombre} ${eliminada.apellido}`,
      ip:      req.ip
    });

    res.json({ estado: 'OK', mensaje: `Solicitud ${id} eliminada correctamente` });
  } catch (err) {
    res.status(500).json({ estado: 'ERROR', mensaje: 'Error eliminando de la base de datos' });
  }
};

module.exports = { getAll, create, remove };