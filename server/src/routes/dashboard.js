import { Router } from 'express';
import { getDb } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/summary', requireAuth, (req, res) => {
  const db = getDb();

  const statusCounts = { saved: 0, applied: 0, interview: 0, offer: 0, rejected: 0 };

  if (req.user.role === 'seeker') {
    const rows = db
      .prepare('SELECT status, COUNT(*) AS count FROM applications WHERE user_id = ? GROUP BY status')
      .all(req.user.id);
    rows.forEach((r) => {
      statusCounts[r.status] = r.count;
    });

    const totalApplications = Object.values(statusCounts).reduce((a, b) => a + b, 0);
    const savedJobsCount = db
      .prepare('SELECT COUNT(*) AS count FROM saved_jobs WHERE user_id = ?')
      .get(req.user.id).count;
    const resumesCount = db
      .prepare('SELECT COUNT(*) AS count FROM resumes WHERE user_id = ?')
      .get(req.user.id).count;
    const openJobsCount = db
      .prepare("SELECT COUNT(*) AS count FROM jobs WHERE status = 'open'")
      .get().count;

    const upcomingInterviews = db
      .prepare(
        `SELECT a.id, a.interview_date, a.status, j.title AS job_title, j.company
         FROM applications a
         JOIN jobs j ON j.id = a.job_id
         WHERE a.user_id = ? AND a.interview_date != ''
         ORDER BY a.interview_date ASC
         LIMIT 5`,
      )
      .all(req.user.id);

    const recentActivity = db
      .prepare(
        `SELECT a.id, a.status, a.updated_at, j.title AS job_title, j.company
         FROM applications a
         JOIN jobs j ON j.id = a.job_id
         WHERE a.user_id = ?
         ORDER BY a.updated_at DESC, a.id DESC
         LIMIT 6`,
      )
      .all(req.user.id);

    return res.json({
      role: 'seeker',
      stats: {
        totalApplications,
        activeInterviews: statusCounts.interview,
        offers: statusCounts.offer,
        savedJobs: savedJobsCount,
        resumes: resumesCount,
        openJobs: openJobsCount,
      },
      statusCounts,
      upcomingInterviews,
      recentActivity,
    });
  }

  // Recruiter analytics
  const rows = db
    .prepare(
      `SELECT a.status, COUNT(*) AS count
       FROM applications a
       JOIN jobs j ON j.id = a.job_id
       WHERE j.posted_by = ?
       GROUP BY a.status`,
    )
    .all(req.user.id);
  rows.forEach((r) => {
    statusCounts[r.status] = r.count;
  });

  const postedJobs = db
    .prepare('SELECT COUNT(*) AS count FROM jobs WHERE posted_by = ?')
    .get(req.user.id).count;
  const openJobs = db
    .prepare("SELECT COUNT(*) AS count FROM jobs WHERE posted_by = ? AND status = 'open'")
    .get(req.user.id).count;
  const totalApplicants = Object.values(statusCounts).reduce((a, b) => a + b, 0);

  const recentActivity = db
    .prepare(
      `SELECT a.id, a.status, a.updated_at, j.title AS job_title, j.company, u.full_name AS applicant_name
       FROM applications a
       JOIN jobs j ON j.id = a.job_id
       JOIN users u ON u.id = a.user_id
       WHERE j.posted_by = ?
       ORDER BY a.updated_at DESC, a.id DESC
       LIMIT 6`,
    )
    .all(req.user.id);

  return res.json({
    role: 'recruiter',
    stats: {
      postedJobs,
      openJobs,
      totalApplicants,
      activeInterviews: statusCounts.interview,
      offers: statusCounts.offer,
    },
    statusCounts,
    upcomingInterviews: [],
    recentActivity,
  });
});

export default router;
