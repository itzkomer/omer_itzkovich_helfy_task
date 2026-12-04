'use strict';

/**
 * Catch-all for any URL that did not match a registered route.
 * Must be mounted after all routes.
 */
function notFoundHandler(req, res) {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

/**
 * Central error middleware. Express recognises it by its four arguments, so
 * `next` must stay in the signature even though it is unused.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // express.json() rejects malformed bodies with a SyntaxError carrying a
  // status - that is a client problem, not a server crash.
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: 'Invalid JSON body. Please send a well-formed JSON object.',
    });
  }

  console.error('[error]', err);

  const status = err && err.status >= 400 && err.status < 600 ? err.status : 500;
  return res.status(status).json({
    error: status === 500 ? 'Internal server error.' : err.message,
  });
}

module.exports = { notFoundHandler, errorHandler };
