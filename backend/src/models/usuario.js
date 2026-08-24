const pool   = require('../config/db');
const bcrypt = require('bcrypt');

const buscarPorUsuario = async (usuario) => {
  const { rows } = await pool.query(
    'SELECT * FROM usuarios WHERE usuario = $1',
    [usuario]
  );
  return rows[0];
};

const buscarPorId = async (id) => {
  const { rows } = await pool.query(
    'SELECT * FROM usuarios WHERE id = $1',
    [id]
  );
  return rows[0];
};

const crear = async ({ usuario, password }) => {
  const hash = await bcrypt.hash(password, 10);
  const { rows } = await pool.query(
    `INSERT INTO usuarios (usuario, password, rol)
     VALUES ($1, $2, 'usuario')
     RETURNING id, usuario, rol`,
    [usuario, hash]
  );
  return rows[0];
};

const obtenerTodos = async () => {
  const { rows } = await pool.query(
    'SELECT id, usuario, rol FROM usuarios ORDER BY id ASC'
  );
  return rows;
};

// Incrementa token_version para invalidar todos los tokens anteriores
const incrementarVersion = async (id) => {
  const { rows } = await pool.query(
    `UPDATE usuarios
     SET token_version = token_version + 1
     WHERE id = $1
     RETURNING token_version`,
    [id]
  );
  return rows[0].token_version;
};

module.exports = { buscarPorUsuario, buscarPorId, crear, obtenerTodos, incrementarVersion };