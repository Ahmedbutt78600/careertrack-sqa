import fs from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import { config } from '../config.js';
import { getDb } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { uploadResume } from '../middleware/upload.js';
import { sanitizeString } from '../utils/validators.js';

const router = Router();

router.get('/', requireAuth, requireRole('seeker'), (req, res) => {
  const db = getDb();
  const resumes = db
    .prepare(
      `SELECT id, user_id, title, version_label, skills_tags, original_name, mime_type, file_size, is_default, created_at
       FROM resumes
       WHERE user_id = ?
       ORDER BY is_default DESC, created_at DESC`,
    )
    .all(req.user.id);
  return res.json({ resumes });
});

router.post('/', requireAuth, requireRole('seeker'), (req, res) => {
  uploadResume.single('file')(req, res, (err) => {
    if (err) {
      const status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
      const message =
        err.code === 'LIMIT_FILE_SIZE'
          ? 'File is too large. Maximum allowed size is 5 MB.'
          : err.message;
      return res.status(status).json({ error: message });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'Please attach a resume file (.pdf, .doc, .docx, .txt).' });
    }

    const title = sanitizeString(req.body.title);
    const versionLabel = sanitizeString(req.body.version_label) || 'v1.0';
    const skillsTags = sanitizeString(req.body.skills_tags);

    if (title.length < 2) {
      fs.rmSync(req.file.path, { force: true });
      return res.status(400).json({ error: 'Resume title must be at least 2 characters.' });
    }

    const db = getDb();
    const existingCount = db
      .prepare('SELECT COUNT(*) AS count FROM resumes WHERE user_id = ?')
      .get(req.user.id).count;

    const isDefault = existingCount === 0 || req.body.is_default === 'true' || req.body.is_default === '1' ? 1 : 0;
    if (isDefault === 1) {
      db.prepare('UPDATE resumes SET is_default = 0 WHERE user_id = ?').run(req.user.id);
    }

    const result = db
      .prepare(
        `INSERT INTO resumes (user_id, title, version_label, skills_tags, original_name, stored_filename, mime_type, file_size, is_default)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        req.user.id,
        title,
        versionLabel,
        skillsTags,
        req.file.originalname,
        req.file.filename,
        req.file.mimetype || 'application/octet-stream',
        req.file.size,
        isDefault,
      );

    const resume = db
      .prepare(
        `SELECT id, user_id, title, version_label, skills_tags, original_name, mime_type, file_size, is_default, created_at
         FROM resumes WHERE id = ?`,
      )
      .get(Number(result.lastInsertRowid));

    return res.status(201).json({ resume });
  });
});

router.patch('/:id/default', requireAuth, requireRole('seeker'), (req, res) => {
  const resumeId = Number(req.params.id);
  const db = getDb();
  const resume = db
    .prepare('SELECT id, user_id FROM resumes WHERE id = ? AND user_id = ?')
    .get(resumeId, req.user.id);

  if (!resume) {
    return res.status(404).json({ error: 'Resume not found.' });
  }

  db.prepare('UPDATE resumes SET is_default = 0 WHERE user_id = ?').run(req.user.id);
  db.prepare('UPDATE resumes SET is_default = 1 WHERE id = ?').run(resumeId);

  const updated = db
    .prepare(
      `SELECT id, user_id, title, version_label, skills_tags, original_name, mime_type, file_size, is_default, created_at
       FROM resumes WHERE id = ?`,
    )
    .get(resumeId);
  return res.json({ resume: updated });
});

router.get('/:id/download', requireAuth, (req, res) => {
  const resumeId = Number(req.params.id);
  const db = getDb();
  const resume = db.prepare('SELECT * FROM resumes WHERE id = ?').get(resumeId);

  if (!resume) {
    return res.status(404).json({ error: 'Resume not found.' });
  }

  const isOwner = resume.user_id === req.user.id;
  let isAllowedRecruiter = false;

  if (req.user.role === 'recruiter') {
    const match = db
      .prepare(
        `SELECT a.id
         FROM applications a
         JOIN jobs j ON j.id = a.job_id
         WHERE a.resume_id = ? AND j.posted_by = ?
         LIMIT 1`,
      )
      .get(resumeId, req.user.id);
    isAllowedRecruiter = Boolean(match);
  }

  if (!isOwner && !isAllowedRecruiter) {
    return res.status(403).json({ error: 'You are not allowed to download this resume.' });
  }

  const filePath = path.join(config.uploadDir, resume.stored_filename);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'Resume file is missing on server.' });
  }

  return res.download(filePath, resume.original_name);
});

router.delete('/:id', requireAuth, requireRole('seeker'), (req, res) => {
  const resumeId = Number(req.params.id);
  const db = getDb();
  const resume = db
    .prepare('SELECT * FROM resumes WHERE id = ? AND user_id = ?')
    .get(resumeId, req.user.id);

  if (!resume) {
    return res.status(404).json({ error: 'Resume not found.' });
  }

  db.prepare('DELETE FROM resumes WHERE id = ?').run(resumeId);
  const filePath = path.join(config.uploadDir, resume.stored_filename);
  fs.rmSync(filePath, { force: true });

  if (resume.is_default === 1) {
    const next = db
      .prepare('SELECT id FROM resumes WHERE user_id = ? ORDER BY created_at DESC LIMIT 1')
      .get(req.user.id);
    if (next) {
      db.prepare('UPDATE resumes SET is_default = 1 WHERE id = ?').run(next.id);
    }
  }

  return res.json({ message: 'Resume deleted successfully.' });
});

export default router;
