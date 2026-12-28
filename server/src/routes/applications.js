import { Router } from 'express';
import { getDb } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { sanitizeString, VALID_APP_STATUSES } from '../utils/validators.js';

const router = Router();

router.get('/', requireAuth, (req, res) => {
  const db = getDb();
  const statusFilter = sanitizeString(req.query.status);
  const jobIdFilter = req.query.job_id ? Number(req.query.job_id) : null;

  if (req.user.role === 'seeker') {
    const conds = ['a.user_id = ?'];
    const params = [req.user.id];
    if (statusFilter && VALID_APP_STATUSES.includes(statusFilter)) {
      conds.push('a.status = ?');
      params.push(statusFilter);
    }

    const applications = db
      .prepare(
        `SELECT a.*,
                j.title AS job_title, j.company, j.location, j.job_type, j.salary_range, j.status AS job_status,
                r.title AS resume_title, r.version_label AS resume_version, r.original_name AS resume_name
         FROM applications a
         JOIN jobs j ON j.id = a.job_id
         LEFT JOIN resumes r ON r.id = a.resume_id
         WHERE ${conds.join(' AND ')}
         ORDER BY a.updated_at DESC, a.id DESC`,
      )
      .all(...params);

    return res.json({ applications });
  }

  // Recruiter sees applicants for jobs they posted
  const conds = ['j.posted_by = ?'];
  const params = [req.user.id];
  if (statusFilter && VALID_APP_STATUSES.includes(statusFilter)) {
    conds.push('a.status = ?');
    params.push(statusFilter);
  }
  if (jobIdFilter) {
    conds.push('a.job_id = ?');
    params.push(jobIdFilter);
  }

  const applications = db
    .prepare(
      `SELECT a.*,
              j.title AS job_title, j.company, j.location, j.job_type,
              u.full_name AS applicant_name, u.email AS applicant_email, u.headline AS applicant_headline,
              r.title AS resume_title, r.version_label AS resume_version, r.original_name AS resume_name
       FROM applications a
       JOIN jobs j ON j.id = a.job_id
       JOIN users u ON u.id = a.user_id
       LEFT JOIN resumes r ON r.id = a.resume_id
       WHERE ${conds.join(' AND ')}
       ORDER BY a.updated_at DESC, a.id DESC`,
    )
    .all(...params);

  return res.json({ applications });
});

router.post('/', requireAuth, requireRole('seeker'), (req, res) => {
  const jobId = Number(req.body.job_id);
  const resumeId = req.body.resume_id ? Number(req.body.resume_id) : null;
  const status = req.body.status || 'applied';
  const coverNote = sanitizeString(req.body.cover_note);
  const notes = sanitizeString(req.body.notes);

  if (!jobId) {
    return res.status(400).json({ error: 'Valid job_id is required.' });
  }
  if (!VALID_APP_STATUSES.includes(status)) {
    return res.status(400).json({ error: `Invalid status. Allowed: ${VALID_APP_STATUSES.join(', ')}.` });
  }

  const db = getDb();
  const job = db.prepare('SELECT id, title, status FROM jobs WHERE id = ?').get(jobId);
  if (!job) {
    return res.status(404).json({ error: 'Job not found.' });
  }
  if (status !== 'saved' && job.status === 'closed') {
    return res.status(400).json({ error: 'This job is closed and no longer accepting applications.' });
  }

  const existing = db
    .prepare('SELECT id FROM applications WHERE job_id = ? AND user_id = ?')
    .get(jobId, req.user.id);
  if (existing) {
    return res.status(409).json({ error: 'You have already tracked or applied to this job.' });
  }

  let validatedResumeId = resumeId;
  if (resumeId) {
    const resume = db
      .prepare('SELECT id FROM resumes WHERE id = ? AND user_id = ?')
      .get(resumeId, req.user.id);
    if (!resume) {
      return res.status(400).json({ error: 'Selected resume was not found in your account.' });
    }
  } else {
    const defaultResume = db
      .prepare('SELECT id FROM resumes WHERE user_id = ? ORDER BY is_default DESC, created_at DESC LIMIT 1')
      .get(req.user.id);
    validatedResumeId = defaultResume ? defaultResume.id : null;
  }

  const result = db
    .prepare(
      `INSERT INTO applications (job_id, user_id, resume_id, status, cover_note, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(jobId, req.user.id, validatedResumeId, status, coverNote, notes);

  const application = db
    .prepare(
      `SELECT a.*, j.title AS job_title, j.company, j.location, j.job_type,
              r.title AS resume_title, r.version_label AS resume_version, r.original_name AS resume_name
       FROM applications a
       JOIN jobs j ON j.id = a.job_id
       LEFT JOIN resumes r ON r.id = a.resume_id
       WHERE a.id = ?`,
    )
    .get(Number(result.lastInsertRowid));

  return res.status(201).json({ application });
});

router.patch('/:id', requireAuth, (req, res) => {
  const appId = Number(req.params.id);
  const db = getDb();

  const existing = db
    .prepare(
      `SELECT a.*, j.posted_by
       FROM applications a
       JOIN jobs j ON j.id = a.job_id
       WHERE a.id = ?`,
    )
    .get(appId);

  if (!existing) {
    return res.status(404).json({ error: 'Application not found.' });
  }

  const isOwner = existing.user_id === req.user.id;
  const isJobRecruiter = req.user.role === 'recruiter' && existing.posted_by === req.user.id;
  if (!isOwner && !isJobRecruiter) {
    return res.status(403).json({ error: 'Not authorized to update this application.' });
  }

  const nextStatus = req.body.status !== undefined ? req.body.status : existing.status;
  if (!VALID_APP_STATUSES.includes(nextStatus)) {
    return res.status(400).json({ error: `Invalid status. Allowed: ${VALID_APP_STATUSES.join(', ')}.` });
  }

  const nextNotes = req.body.notes !== undefined ? sanitizeString(req.body.notes) : existing.notes;
  const nextInterviewDate =
    req.body.interview_date !== undefined ? sanitizeString(req.body.interview_date) : existing.interview_date;
  const nextCoverNote =
    req.body.cover_note !== undefined ? sanitizeString(req.body.cover_note) : existing.cover_note;

  db.prepare(
    `UPDATE applications
     SET status = ?, notes = ?, interview_date = ?, cover_note = ?, updated_at = datetime('now')
     WHERE id = ?`,
  ).run(nextStatus, nextNotes, nextInterviewDate, nextCoverNote, appId);

  const application = db
    .prepare(
      `SELECT a.*, j.title AS job_title, j.company, j.location, j.job_type,
              u.full_name AS applicant_name, u.email AS applicant_email,
              r.title AS resume_title, r.version_label AS resume_version, r.original_name AS resume_name
       FROM applications a
       JOIN jobs j ON j.id = a.job_id
       JOIN users u ON u.id = a.user_id
       LEFT JOIN resumes r ON r.id = a.resume_id
       WHERE a.id = ?`,
    )
    .get(appId);

  return res.json({ application });
});

router.delete('/:id', requireAuth, requireRole('seeker'), (req, res) => {
  const appId = Number(req.params.id);
  const db = getDb();
  const existing = db
    .prepare('SELECT id FROM applications WHERE id = ? AND user_id = ?')
    .get(appId, req.user.id);

  if (!existing) {
    return res.status(404).json({ error: 'Application not found.' });
  }

  db.prepare('DELETE FROM applications WHERE id = ?').run(appId);
  return res.json({ message: 'Application removed successfully.' });
});

export default router;
