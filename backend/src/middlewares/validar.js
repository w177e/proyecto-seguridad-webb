const { body, validationResult } = require('express-validator');

// Ejecuta las validaciones y responde si hay errores
const validar = (req, res, next) => {
  const errores = validationResult(req);
  if (!errores.isEmpty()) {
    return res.status(400).json({
      estado:  'ERROR',
      mensaje: 'Datos inválidos',
      errores: errores.array().map(e => ({ campo: e.path, mensaje: e.msg }))
    });
  }
  next();
};

// Reglas para login
const reglasLogin = [
  body('usuario')
    .trim()
    .notEmpty().withMessage('El usuario es obligatorio')
    .isLength({ max: 50 }).withMessage('El usuario no puede superar 50 caracteres'),
  body('password')
    .notEmpty().withMessage('La contraseña es obligatoria')
    .isLength({ min: 4 }).withMessage('La contraseña debe tener al menos 4 caracteres')
];

// Reglas para crear solicitud
const reglasSolicitud = [
  body('nombre')
    .trim()
    .notEmpty().withMessage('El nombre es obligatorio')
    .isLength({ max: 100 }).withMessage('El nombre no puede superar 100 caracteres')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/).withMessage('El nombre solo puede contener letras'),
  body('apellido')
    .trim()
    .notEmpty().withMessage('El apellido es obligatorio')
    .isLength({ max: 100 }).withMessage('El apellido no puede superar 100 caracteres')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/).withMessage('El apellido solo puede contener letras'),
  body('correo')
    .trim()
    .notEmpty().withMessage('El correo es obligatorio')
    .isEmail().withMessage('El correo no tiene un formato válido'),
  body('mensaje')
    .trim()
    .notEmpty().withMessage('El mensaje es obligatorio')
    .isLength({ max: 500 }).withMessage('El mensaje no puede superar 500 caracteres')
];

// Reglas para crear usuario
const reglasUsuario = [
  body('usuario')
    .trim()
    .notEmpty().withMessage('El usuario es obligatorio')
    .isLength({ min: 3, max: 50 }).withMessage('El usuario debe tener entre 3 y 50 caracteres')
    .isAlphanumeric().withMessage('El usuario solo puede contener letras y números'),
  body('password')
    .notEmpty().withMessage('La contraseña es obligatoria')
    .isLength({ min: 4 }).withMessage('La contraseña debe tener al menos 4 caracteres')
];

module.exports = { validar, reglasLogin, reglasSolicitud, reglasUsuario };