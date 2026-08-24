const pool = require('../config/db');

const validar = ({ nombre, apellido, correo, mensaje }) => {
  return nombre && apellido && correo && mensaje;
};

const crear = async ({ nombre, apellido, correo, mensaje }) => {
  const query = `
    INSERT INTO solicitudes (nombre, apellido, correo, mensaje)
    VALUES ($1, $2, $3, $4)
    RETURNING *;
  `;
  const resultado = await pool.query(query, [nombre, apellido, correo, mensaje]);
  return resultado.rows[0];
};

const obtenerTodos = async ({ nombre = '', correo = '' } = {}) => {
  let query     = 'SELECT * FROM solicitudes WHERE 1=1';
  const valores = [];

  if (nombre) {
    valores.push(`%${nombre}%`);
    query += ` AND nombre ILIKE $${valores.length}`;
  }

  if (correo) {
    valores.push(`%${correo}%`);
    query += ` AND correo ILIKE $${valores.length}`;
  }

  query += ' ORDER BY id ASC';

  const resultado = await pool.query(query, valores);
  return resultado.rows;
};

const eliminar = async (id) => {
  const resultado = await pool.query(
    'DELETE FROM solicitudes WHERE id = $1 RETURNING *',
    [id]
  );
  return resultado.rows[0]; // devuelve la fila eliminada o undefined si no existía
};

module.exports = { validar, crear, obtenerTodos, eliminar };