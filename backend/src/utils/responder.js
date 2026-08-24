const { create } = require('xmlbuilder2');

function objetoAXML(obj, etiquetaRaiz) {
  const doc = create({ version: '1.0', encoding: 'UTF-8' })
    .ele(etiquetaRaiz);

  Object.entries(obj).forEach(([key, value]) => {
    doc.ele(key).txt(String(value));
  });

  return doc.end({ prettyPrint: true });
}

function arrayAXML(arr, etiquetaRaiz, etiquetaItem) {
  const doc = create({ version: '1.0', encoding: 'UTF-8' })
    .ele(etiquetaRaiz);

  arr.forEach(obj => {
    const item = doc.ele(etiquetaItem);
    Object.entries(obj).forEach(([key, value]) => {
      item.ele(key).txt(String(value));
    });
  });

  return doc.end({ prettyPrint: true });
}

function responder(res, datos, etiquetaRaiz = 'solicitudes', etiquetaItem = 'solicitud') {
  const accept = res.req.headers['accept'] || '';

  if (accept.includes('application/xml')) {
    const xml = Array.isArray(datos)
      ? arrayAXML(datos, etiquetaRaiz, etiquetaItem)
      : objetoAXML(datos, etiquetaItem);

    res.setHeader('Content-Type', 'application/xml');
    return res.send(xml);
  }

  res.json(datos);
}

module.exports = { responder };
