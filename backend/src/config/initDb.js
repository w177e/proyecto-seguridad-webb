const pool   = require('./db');
const bcrypt = require('bcrypt');

const crearTablas = async () => {
  const querySolicitudes = `
    CREATE TABLE IF NOT EXISTS solicitudes (
      id        SERIAL PRIMARY KEY,
      nombre    VARCHAR(100) NOT NULL,
      apellido  VARCHAR(100) NOT NULL,
      correo    VARCHAR(150) NOT NULL,
      mensaje   TEXT NOT NULL,
      fecha     TIMESTAMP DEFAULT NOW()
    );
  `;

  const queryUsuarios = `
    CREATE TABLE IF NOT EXISTS usuarios (
      id            SERIAL PRIMARY KEY,
      usuario       VARCHAR(50) UNIQUE NOT NULL,
      password      VARCHAR(255) NOT NULL,
      rol           VARCHAR(20) NOT NULL DEFAULT 'usuario',
      token_version INTEGER NOT NULL DEFAULT 0
    );
  `;

  // Agregar columna token_version si ya existe la tabla sin ella
  const queryAgregarColumna = `
    ALTER TABLE usuarios
    ADD COLUMN IF NOT EXISTS token_version INTEGER NOT NULL DEFAULT 0;
  `;

  // <--- 1. NUEVA TABLA DE AUDITORÍA --->
  const queryAuditoria = `
    CREATE TABLE IF NOT EXISTS auditoria (
      id        SERIAL PRIMARY KEY,
      usuario   VARCHAR(50),
      accion    VARCHAR(100) NOT NULL,
      detalle   TEXT,
      ip        VARCHAR(50),
      fecha     TIMESTAMP DEFAULT NOW()
    );
  `;

  try {
    await pool.query(querySolicitudes);
    await pool.query(queryUsuarios);
    await pool.query(queryAgregarColumna);
    await pool.query(queryAuditoria); // <--- 2. EJECUTAMOS LA CREACIÓN DE LA TABLA
    console.log('Tablas verificadas/creadas correctamente');

    await crearUsuariosIniciales();
  } catch (err) {
    console.error('Error creando las tablas:', err.message);
  }
};

const crearUsuariosIniciales = async () => {
  const { rows } = await pool.query('SELECT COUNT(*) FROM usuarios');

  if (parseInt(rows[0].count) > 0) return; // ya hay usuarios, no duplicar

  const passwordAdmin   = await bcrypt.hash('1234', 10);
  const passwordUsuario = await bcrypt.hash('1234', 10);

  await pool.query(
    `INSERT INTO usuarios (usuario, password, rol) VALUES ($1, $2, $3), ($4, $5, $6)`,
    ['admin', passwordAdmin, 'administrador', 'usuario1', passwordUsuario, 'usuario']
  );

  console.log('Usuarios iniciales creados: admin / usuario1 (password: 1234)');
};

module.exports = crearTablas;

// <--- 3. ACTIVAMOS LA FUNCIÓN PARA PODER CORRERLA EN LA TERMINAL --->
crearTablas();