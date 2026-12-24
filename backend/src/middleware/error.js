const config = require('../config');

// Express recognises error handlers by their four-argument signature, so `_next` must stay.
module.exports = (err, req, res, _next) => {
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'Fotografia është shumë e madhe (maks. 5 MB).' });
  if (err.name === 'MulterError') return res.status(400).json({ error: err.message });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'JSON i pavlefshëm.' });
  if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Ky regjistrim ekziston tashmë.' });
  if (err.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ error: 'Referencë e pavlefshme.' });
  if (err.code === 'ER_CHECK_CONSTRAINT_VIOLATED' || err.errno === 4025) return res.status(400).json({ error: 'Të dhënat shkelin kufizimet e bazës së të dhënave.' });

  const status = err.status || 500;
  // Log only unexpected errors; deliberate HttpError 5xx (e.g. 503) are not noise
  if (status >= 500 && !err.status) console.error(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`, err);
  res.status(status).json({
    error: status >= 500 && config.env === 'production' ? 'Gabim i brendshëm i serverit.' : err.message,
    ...(err.details ? { details: err.details } : {}),
  });
};
