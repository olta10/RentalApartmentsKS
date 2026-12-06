const { badRequest } = require('../utils/errors');

// validate({ body: schema, query: schema, params: schema }) - replaces with parsed values
module.exports = (schemas) => (req, _res, next) => {
  for (const part of ['params', 'query', 'body']) {
    if (!schemas[part]) continue;
    const r = schemas[part].safeParse(req[part] ?? {});
    if (!r.success) {
      const details = r.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
      return next(badRequest('Të dhënat e dërguara nuk janë të vlefshme.', details));
    }
    Object.defineProperty(req, part, { value: r.data, writable: true, configurable: true });
  }
  next();
};
