const xml2js = require('xml2js');

module.exports = (req, res, next) => {
  const contentType = req.headers['content-type'] || '';

  if (!contentType.includes('application/xml')) return next();

  let rawBody = '';

  req.on('data', chunk => { rawBody += chunk.toString(); });

  req.on('end', () => {
    if (!rawBody) return next();

    xml2js.parseString(rawBody, { explicitArray: false }, (err, result) => {
      if (err) {
        return res.status(400).json({ estado: 'ERROR', mensaje: 'XML inválido' });
      }
      const etiquetaRaiz = Object.keys(result)[0];
      req.body = result[etiquetaRaiz];
      next();
    });
  });
};