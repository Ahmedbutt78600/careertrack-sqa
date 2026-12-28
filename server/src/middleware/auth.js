import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { getDb } from '../db.js';

export function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn },
  );
}

function extractUserFromHeader(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  if (!token) return null;
  try {
    const payload = jwt.verify(token, config.jwtSecret);
    const db = getDb();
    const user = db
      .prepare('SELECT id, full_name, email, role, headline, created_at FROM users WHERE id = ?')
      .get(payload.id);
    return user || null;
  } catch {
    return null;
  }
}

export function requireAuth(req, res, next) {
  const user = extractUserFromHeader(req);
  if (!user) {
    return res.status(401).json({ error: 'Authentication required. Please log in.' });
  }
  req.user = user;
  return next();
}

export function optionalAuth(req, _res, next) {
  req.user = extractUserFromHeader(req);
  return next();
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Access denied. Allowed role(s): ${roles.join(', ')}.`,
      });
    }
    return next();
  };
}
