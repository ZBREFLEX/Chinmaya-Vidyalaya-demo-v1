/** Forward rejected promises from async route handlers to the centralized error handler. */
export default (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
