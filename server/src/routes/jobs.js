import { Router } from 'express';
import { getDb } from '../db.js';
import { optionalAuth, requireAuth, requireRole } from '../middleware/auth.js';
import { sanitizeString, validateJobInput } from '../utils/validators.js';

const router = Router();

router.get('/saved-list', requireAuth, requireRole('seeker'), (req, res) => {
  const db = getDb();
  const jobs = db
    .prepare(
      `SELECT j.*, u.full_name AS recruiter_name, 1 AS is_saved,
              (SELECT status FROM applications a WHERE a.job_id = j.id AND a.user_id = ?) AS application_status
       FROM saved_jobs s
       JOIN jobs j ON j.id = s.job_id
       JOIN users u ON u.id = j.posted_by
       WHERE s.user_id = ?
       ORDER BY s.created_at DESC`,
    )
    .all(req.user.id, req.user.id);

  return res.json({ jobs: jobs.map((j) => ({ ...j, is_saved: true })) });
});

router.get('/', optionalAuth, (req, res) => {
  const q = sanitizeString(req.query.q);
  const location = sanitizeString(req.query.location);
  const jobType = sanitizeString(req.query.job_type);
  const category = sanitizeString(req.query.category);
  const status = sanitizeString(req.query.status);
  const mineOnly = req.query.mine === 'true';

  const conditions = [];
  const params = [];

  if (q) {
    conditions.push('(j.title LIKE ? OR j.company LIKE ? OR j.description LIKE ? OR j.requirements LIKE ?)');
    const like = `%${q}%`;
    params.push(like, like, like, like);
  }
  if (location) {
    conditions.push('j.location LIKE ?');
    params.push(`%${location}%`);
  }
  if (jobType) {
    conditions.push('j.job_type = ?');
    params.push(jobType);
  }
  if (category) {
    conditions.push('j.category = ?');
    params.push(category);
  }
  if (status) {
    conditions.push('j.status = ?');
    params.push(status);
  }
  if (mineOnly && req.user?.role === 'recruiter') {
    conditions.push('j.posted_by = ?');
    params.push(req.user.id);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const db = getDb();

  const rows = db
    .prepare(
      `SELECT j.*, u.full_name AS recruiter_name,
              (SELECT COUNT(*) FROM applications a WHERE a.job_id = j.id) AS applicant_count
       FROM jobs j
       JOIN users u ON u.id = j.posted_by
       ${whereClause}
       ORDER BY j.created_at DESC, j.id DESC`,
    )
    .all(...params);

  let savedSet = new Set();
  const appMap = new Map();
  if (req.user?.role === 'seeker') {
    const saved = db.prepare('SELECT job_id FROM saved_jobs WHERE user_id = ?').all(req.user.id);
    savedSet = new Set(saved.map((s) => s.job_id));
    const apps = db
      .prepare('SELECT job_id, id, status FROM applications WHERE user_id = ?')
      .all(req.user.id);
    apps.forEach((a) => appMap.set(a.job_id, { id: a.id, status: a.status }));
  }

  const jobs = rows.map((job) => {
    const app = appMap.get(job.id);
    return {
      ...job,
      is_saved: savedSet.has(job.id),
      application_id: app ? app.id : null,
      application_status: app ? app.status : null,
    };
  });

  return res.json({ jobs });
});

router.get('/:id', optionalAuth, (req, res) => {
  const jobId = Number(req.params.id);
  const db = getDb();
  const job = db
    .prepare(
      `SELECT j.*, u.full_name AS recruiter_name,
              (SELECT COUNT(*) FROM applications a WHERE a.job_id = j.id) AS applicant_count
       FROM jobs j
       JOIN users u ON u.id = j.posted_by
       WHERE j.id = ?`,
    )
    .get(jobId);

  if (!job) {
    return res.status(404).json({ error: 'Job not found.' });
  }

  let isSaved = false;
  let applicationStatus = null;
  if (req.user?.role === 'seeker') {
    isSaved = Boolean(
      db.prepare('SELECT 1 FROM saved_jobs WHERE user_id = ? AND job_id = ?').get(req.user.id, jobId),
    );
    const app = db
      .prepare('SELECT status FROM applications WHERE user_id = ? AND job_id = ?')
      .get(req.user.id, jobId);
    applicationStatus = app ? app.status : null;
  }

  return res.json({ job: { ...job, is_saved: isSaved, application_status: applicationStatus } });
});

router.post('/', requireAuth, requireRole('recruiter'), (req, res) => {
  const errors = validateJobInput(req.body, false);
  if (errors.length > 0) {
    return res.status(400).json({ error: errors[0], details: errors });
  }

  const db = getDb();
  const result = db
    .prepare(
      `INSERT INTO jobs (posted_by, title, company, location, job_type, category, salary_range, description, requirements, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      req.user.id,
      sanitizeString(req.body.title),
      sanitizeString(req.body.company),
      sanitizeString(req.body.location),
      req.body.job_type,
      sanitizeString(req.body.category),
      sanitizeString(req.body.salary_range) || 'Negotiable',
      sanitizeString(req.body.description),
      sanitizeString(req.body.requirements),
      req.body.status || 'open',
    );

  const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(Number(result.lastInsertRowid));
  return res.status(201).json({ job });
});

router.put('/:id', requireAuth, requireRole('recruiter'), (req, res) => {
  const jobId = Number(req.params.id);
  const db = getDb();
  const existing = db.prepare('SELECT * FROM jobs WHERE id = ?').get(jobId);

  if (!existing) {
    return res.status(404).json({ error: 'Job not found.' });
  }
  if (existing.posted_by !== req.user.id) {
    return res.status(403).json({ error: 'You can only edit jobs you posted.' });
  }

  const errors = validateJobInput(req.body, true);
  if (errors.length > 0) {
    return res.status(400).json({ error: errors[0], details: errors });
  }

  const updated = {
    title: req.body.title !== undefined ? sanitizeString(req.body.title) : existing.title,
    company: req.body.company !== undefined ? sanitizeString(req.body.company) : existing.company,
    location: req.body.location !== undefined ? sanitizeString(req.body.location) : existing.location,
    job_type: req.body.job_type !== undefined ? req.body.job_type : existing.job_type,
    category: req.body.category !== undefined ? sanitizeString(req.body.category) : existing.category,
    salary_range:
      req.body.salary_range !== undefined ? sanitizeString(req.body.salary_range) : existing.salary_range,
    description:
      req.body.description !== undefined ? sanitizeString(req.body.description) : existing.description,
    requirements:
      req.body.requirements !== undefined ? sanitizeString(req.body.requirements) : existing.requirements,
    status: req.body.status !== undefined ? req.body.status : existing.status,
  };

  db.prepare(
    `UPDATE jobs
     SET title = ?, company = ?, location = ?, job_type = ?, category = ?, salary_range = ?, description = ?, requirements = ?, status = ?
     WHERE id = ?`,
  ).run(
    updated.title,
    updated.company,
    updated.location,
    updated.job_type,
    updated.category,
    updated.salary_range,
    updated.description,
    updated.requirements,
    updated.status,
    jobId,
  );

  const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(jobId);
  return res.json({ job });
});

router.delete('/:id', requireAuth, requireRole('recruiter'), (req, res) => {
  const jobId = Number(req.params.id);
  const db = getDb();
  const existing = db.prepare('SELECT * FROM jobs WHERE id = ?').get(jobId);

  if (!existing) {
    return res.status(404).json({ error: 'Job not found.' });
  }
  if (existing.posted_by !== req.user.id) {
    return res.status(403).json({ error: 'You can only delete jobs you posted.' });
  }

  db.prepare('DELETE FROM jobs WHERE id = ?').run(jobId);
  return res.json({ message: 'Job deleted successfully.' });
});

router.post('/:id/save', requireAuth, requireRole('seeker'), (req, res) => {
  const jobId = Number(req.params.id);
  const db = getDb();
  const job = db.prepare('SELECT id FROM jobs WHERE id = ?').get(jobId);
  if (!job) {
    return res.status(404).json({ error: 'Job not found.' });
  }

  const existing = db
    .prepare('SELECT id FROM saved_jobs WHERE user_id = ? AND job_id = ?')
    .get(req.user.id, jobId);

  if (existing) {
    db.prepare('DELETE FROM saved_jobs WHERE id = ?').run(existing.id);
    return res.json({ saved: false, message: 'Job removed from saved list.' });
  }

  db.prepare('INSERT INTO saved_jobs (user_id, job_id) VALUES (?, ?)').run(req.user.id, jobId);
  return res.json({ saved: true, message: 'Job saved to your bookmarks.' });
});

export default router;
