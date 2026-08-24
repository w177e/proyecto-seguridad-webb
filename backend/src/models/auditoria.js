const pool = require('../config/db');

const registrar = async ({ usuario, accion, detalle, ip }) => {
  try {
    await pool.query(
      `INSERT INTO auditoria (usuario, accion, detalle, ip)
       VALUES ($1, $2, $3, $4)`,
      [usuario || 'anonimo', accion, detalle || null, ip || null]
    );
  } catch (err) {
    console.error('Error registrando auditoría:', err.message);
  }
};

const obtenerTodos = async ({ usuario = '', accion = '' } = {}) => {
  let query     = 'SELECT * FROM auditoria WHERE 1=1';
  const valores = [];

  if (usuario) {
    valores.push(`%${usuario}%`);
    query += ` AND usuario ILIKE $${valores.length}`;
  }

  if (accion) {
    valores.push(`%${accion}%`);
    query += ` AND accion ILIKE $${valores.length}`;
  }

  query += ' ORDER BY fecha DESC';
  
  const { rows } = await pool.query(query, valores);
  return rows;
};

module.exports = { registrar, obtenerTodos };