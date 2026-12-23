/** 404 Not Found handler */
export const notFound = (req, res, next) => {
  const error = new Error('Route not found');
  res.status(404);
  next(error);
};

/**
 * Centralized error handler. Maps known error types to safe client messages and never
 * returns internals (stack traces, query details) in production.
 */
export const errorHandler = (err, req, res, _next) => {
  let statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : (Number.isInteger(err.status) && err.status >= 400 && err.status <= 599 ? err.status : 500);
  let message = 'Internal Server Error';
  let errors;

  if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Malformed JSON in request body';
  } else if (err.name === 'ValidationError' && err.errors) {
    statusCode = 400;
    message = 'Validation failed';
    errors = Object.values(err.errors).map((e) => e.message);
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid identifier';
  } else if (err.code === 11000) {
    statusCode = 409;
    message = 'A record with that value already exists';
  } else if (statusCode < 500 || process.env.NODE_ENV !== 'production') {
    message = err.message || message;
  }

  if (statusCode >= 500) console.error(`[error] ${req.method} ${req.originalUrl}: ${err.message}`);

  res.status(statusCode).json({
    success: false,
    message,
    ...(errors && { errors }),
    ...(process.env.NODE_ENV === 'development' && statusCode >= 500 && { stack: err.stack }),
  });
};
