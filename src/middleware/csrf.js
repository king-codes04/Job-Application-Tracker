const crypto = require('crypto');

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

const ensureToken = (req) => {
  if (!req.session.csrfToken) {
    req.session.csrfToken = crypto.randomBytes(32).toString('hex');
  }
  return req.session.csrfToken;
};

const getRequestOrigin = (req) => {
  const origin = req.get('origin');
  if (origin) return origin;

  const referer = req.get('referer');
  if (!referer) return null;

  try {
    return new URL(referer).origin;
  } catch (err) {
    return null;
  }
};

const isSameOrigin = (req) => {
  const requestOrigin = getRequestOrigin(req);
  if (!requestOrigin) return false;

  const host = req.get('host');
  if (!host) return false;

  const expectedOrigin = `${req.protocol}://${host}`;
  return requestOrigin === expectedOrigin;
};

exports.csrfProtection = (req, res, next) => {
  if (!req.session) {
    return next(new Error('Session middleware must be configured before CSRF protection.'));
  }

  const token = ensureToken(req);
  res.locals.csrfToken = token;

  if (SAFE_METHODS.has(req.method)) {
    return next();
  }

  const submittedToken = req.body && req.body._csrf;
  if (submittedToken === token || isSameOrigin(req)) {
    return next();
  }

  {
    return res.status(403).send('Invalid CSRF token');
  }
};
