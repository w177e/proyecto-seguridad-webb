const morgan = require('morgan');

// Formato personalizado
morgan.token('memoria', () => {
  const mb = (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2);
  return `${mb}mb`;
});

module.exports = morgan(
  ':date[iso] | :method | :url | :status | :response-time ms | heap: :memoria'
);