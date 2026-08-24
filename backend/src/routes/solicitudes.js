const express            = require('express');
const router             = express.Router();
const controller         = require('../controllers/solicitudes');
const authController     = require('../controllers/auth');
const usuariosController = require('../controllers/usuarios');
const auditoriaController = require('../controllers/auditoria'); // <--- 1. IMPORTAMOS EL CONTROLADOR
const authMiddleware     = require('../middlewares/auth');
const soloAdmin          = require('../middlewares/soloAdmin');
const { validar, reglasLogin, reglasSolicitud, reglasUsuario } = require('../middlewares/validar');

// ── Rutas públicas ────────────────────────────────────────────────────────────
router.post('/login',           reglasLogin, validar, authController.login);
router.get('/sesion',           authController.verificar);
router.post('/sesion/extender', authController.extender);

// ── Protección: requiere sesión ───────────────────────────────────────────────
router.use(authMiddleware);

// ── Rutas protegidas ──────────────────────────────────────────────────────────
router.post('/logout', authController.logout);

router.get('/saludo', (req, res) => {
  const { responder } = require('../utils/responder');
  responder(res, { estado: 'OK', mensaje: 'API funcionando correctamente' }, 'respuesta', 'respuesta');
});

// Solicitudes
router.post('/solicitudes',       reglasSolicitud, validar, controller.create);
router.get('/solicitudes',        soloAdmin, controller.getAll);
router.delete('/solicitudes/:id', soloAdmin, controller.remove);

// Usuarios
router.get('/usuarios',  soloAdmin, usuariosController.getAll);
router.post('/usuarios', soloAdmin, reglasUsuario, validar, usuariosController.create);

// Auditoría — solo admin
router.get('/auditoria', soloAdmin, auditoriaController.getAll); // <--- 2. CONECTAMOS LA RUTA

module.exports = router;