import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { getDb } from '../db.js';
import { requireAuth, signToken } from '../middleware/auth.js';
import { isValidEmail, sanitizeString, validateRegistrationInput } from '../utils/validators.js';

const router = Router();

router.post('/register', (req, res) => {
  const fullName = sanitizeString(req.body.fullName || req.body.full_name);
  const email = sanitizeString(req.body.email).toLowerCase();
  const password = req.body.password || '';
  const role = req.body.role || 'seeker';
  const headline = sanitizeString(req.body.headline);

  const errors = validateRegistrationInput({ fullName, email, password, role });
  if (errors.length > 0) {
    return res.status(400).json({ error: errors[0], details: errors });
  }

  const db = getDb();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  const result = db
    .prepare('INSERT INTO users (full_name, email, password_hash, role, headline) VALUES (?, ?, ?, ?, ?)')
    .run(fullName, email, passwordHash, role, headline);

  const user = db
    .prepare('SELECT id, full_name, email, role, headline, created_at FROM users WHERE id = ?')
    .get(Number(result.lastInsertRowid));

  const token = signToken(user);
  return res.status(201).json({ token, user });
});

router.post('/login', (req, res) => {
  const email = sanitizeString(req.body.email).toLowerCase();
  const password = req.body.password || '';

  if (!isValidEmail(email) || !password) {
    return res.status(400).json({ error: 'Valid email and password are required.' });
  }

  const db = getDb();
  const row = db
    .prepare('SELECT id, full_name, email, password_hash, role, headline, created_at FROM users WHERE email = ?')
    .get(email);

  if (!row || !bcrypt.compareSync(password, row.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const { password_hash, ...user } = row;
  const token = signToken(user);
  return res.json({ token, user });
});

router.get('/me', requireAuth, (req, res) => {
  return res.json({ user: req.user });
});

export default router;
