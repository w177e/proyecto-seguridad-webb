const express = require('express');
const path = require('path');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const logger = require('./middlewares/logger');
const xmlParser = require('./middlewares/xmlParser');
const routes = require('./routes/solicitudes');
const errorHandler = require('./middlewares/errorHandler'); // <--- 1. IMPORTAMOS EL ESCUDO AQUÍ

const app = express();

const enDesarrollo = process.env.NODE_ENV !== 'production';

// Límite general
const limiteGeneral = rateLimit({
  windowMs: 1 * 60 * 1000,
  limit: 10,
  // skip: () => enDesarrollo,
  message: {
    estado: 'ERROR',
    mensaje: 'Demasiadas peticiones, intenta en 1 minuto'
  }
});

// Límite de login
const limiteLogin = rateLimit({
  windowMs: 1 * 60 * 1000,
  limit: 5,
  // skip: () => enDesarrollo,  <--- COMENTA O BORRA ESTA LÍNEA
  message: {
    estado: 'ERROR',
    mensaje: 'Demasiados intentos de login, intenta en 1 minuto'
  }
});

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      connectSrc: ["'self'"],
      imgSrc: ["'self'", 'data:'],
      fontSrc: ["'self'"]
    }
  },
  crossOriginEmbedderPolicy: false
}));

// Se mantienen para que funcionen en producción.
// En desarrollo, skip() los omite.
app.use(limiteGeneral);
app.use('/api/login', limiteLogin);

app.use(logger);
app.use(express.json());
app.use(xmlParser);

app.use('/api', routes);

app.use(express.static(path.join(__dirname, '../../frontend')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../../frontend/dashboard.html'));
});

app.use((req, res) => {
  res.sendFile(path.join(__dirname, '../../frontend/dashboard.html'));
});

// 5. Manejo global de errores — siempre al final
app.use(errorHandler); // <--- 2. ACTIVAMOS LA RED DE SEGURIDAD AL FINAL

module.exports = app;