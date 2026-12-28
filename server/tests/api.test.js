import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'careertrack-test-'));
process.env.DB_PATH = path.join(tempDir, 'test.db');
process.env.UPLOAD_DIR = path.join(tempDir, 'uploads');
process.env.JWT_SECRET = 'test-secret-careertrack';

const { createApp } = await import('../src/app.js');
const { closeDb } = await import('../src/db.js');
const app = createApp();

let seekerToken = '';
let recruiterToken = '';
let createdJobId = null;
let createdResumeId = null;
let createdAppId = null;

afterAll(() => {
  closeDb();
  fs.rmSync(tempDir, { recursive: true, force: true });
});

beforeAll(async () => {
  const seekerLogin = await request(app)
    .post('/api/auth/login')
    .send({ email: 'seeker@careertrack.test', password: 'Password123!' });
  seekerToken = seekerLogin.body.token;

  const recruiterLogin = await request(app)
    .post('/api/auth/login')
    .send({ email: 'recruiter@careertrack.test', password: 'Password123!' });
  recruiterToken = recruiterLogin.body.token;
});

describe('API Integration Tests — CareerTrack Backend', () => {
  it('GET /api/health returns service status ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('careertrack-api');
  });

  it('POST /api/auth/register creates a new user and rejects duplicate email', async () => {
    const payload = {
      fullName: 'Syed Labeed Test',
      email: 'labeed.new@careertrack.test',
      password: 'Password123!',
      role: 'seeker',
    };
    const res = await request(app).post('/api/auth/register').send(payload);
    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.email).toBe(payload.email);
    expect(res.body.user.password_hash).toBeUndefined();

    const dup = await request(app).post('/api/auth/register').send(payload);
    expect(dup.status).toBe(409);
  });

  it('POST /api/auth/login rejects wrong password with 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'seeker@careertrack.test', password: 'WrongPassword!' });
    expect(res.status).toBe(401);
  });

  it('GET /api/auth/me enforces authentication (401 without token)', async () => {
    const noAuth = await request(app).get('/api/auth/me');
    expect(noAuth.status).toBe(401);

    const withAuth = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${seekerToken}`);
    expect(withAuth.status).toBe(200);
    expect(withAuth.body.user.role).toBe('seeker');
  });

  it('Enforces RBAC: seeker cannot post jobs (403) and recruiter cannot upload resumes (403)', async () => {
    const jobRes = await request(app)
      .post('/api/jobs')
      .set('Authorization', `Bearer ${seekerToken}`)
      .send({
        title: 'Unauthorized Job',
        company: 'HackCo',
        location: 'Karachi',
        job_type: 'Remote',
        category: 'Engineering',
        description: 'Should be rejected by role guard.',
      });
    expect(jobRes.status).toBe(403);

    const resumeRes = await request(app)
      .get('/api/resumes')
      .set('Authorization', `Bearer ${recruiterToken}`);
    expect(resumeRes.status).toBe(403);
  });

  it('Uploads, sets default, downloads, and blocks invalid resume extensions', async () => {
    const badFile = await request(app)
      .post('/api/resumes')
      .set('Authorization', `Bearer ${seekerToken}`)
      .field('title', 'Bad File')
      .attach('file', Buffer.from('not allowed'), 'script.js');
    expect(badFile.status).toBe(400);

    const uploadRes = await request(app)
      .post('/api/resumes')
      .set('Authorization', `Bearer ${seekerToken}`)
      .field('title', 'Playwright Specialist CV')
      .field('version_label', 'v3.0')
      .field('skills_tags', 'Playwright, Vitest, Supertest')
      .attach('file', Buffer.from('Sample Playwright resume content'), 'ahad_cv.txt');

    expect(uploadRes.status).toBe(201);
    createdResumeId = uploadRes.body.resume.id;

    const defaultRes = await request(app)
      .patch(`/api/resumes/${createdResumeId}/default`)
      .set('Authorization', `Bearer ${seekerToken}`);
    expect(defaultRes.status).toBe(200);
    expect(defaultRes.body.resume.is_default).toBe(1);

    const downloadRes = await request(app)
      .get(`/api/resumes/${createdResumeId}/download`)
      .set('Authorization', `Bearer ${seekerToken}`);
    expect(downloadRes.status).toBe(200);
  });

  it('Recruiter creates, updates, and filters jobs', async () => {
    const createRes = await request(app)
      .post('/api/jobs')
      .set('Authorization', `Bearer ${recruiterToken}`)
      .send({
        title: 'Lead SDET Automation Engineer',
        company: 'QualityFirst Labs',
        location: 'Karachi',
        job_type: 'Full-time',
        category: 'Quality Assurance',
        salary_range: 'PKR 150,000 - 220,000',
        description: 'Build end-to-end automated testing pipelines in CI/CD.',
        requirements: 'Playwright, Vitest, Supertest, GitHub Actions',
      });
    expect(createRes.status).toBe(201);
    createdJobId = createRes.body.job.id;

    const searchRes = await request(app).get('/api/jobs?q=SDET&location=Karachi');
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.jobs.some((j) => j.id === createdJobId)).toBe(true);

    const updateRes = await request(app)
      .put(`/api/jobs/${createdJobId}`)
      .set('Authorization', `Bearer ${recruiterToken}`)
      .send({ salary_range: 'PKR 180,000 - 240,000' });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.job.salary_range).toBe('PKR 180,000 - 240,000');
  });

  it('Seeker saves/unsaves a job', async () => {
    const saveRes = await request(app)
      .post(`/api/jobs/${createdJobId}/save`)
      .set('Authorization', `Bearer ${seekerToken}`);
    expect(saveRes.status).toBe(200);
    expect(saveRes.body.saved).toBe(true);

    const unsaveRes = await request(app)
      .post(`/api/jobs/${createdJobId}/save`)
      .set('Authorization', `Bearer ${seekerToken}`);
    expect(unsaveRes.status).toBe(200);
    expect(unsaveRes.body.saved).toBe(false);
  });

  it('Seeker applies to job, blocks duplicate apply (409), and blocks closed job (400)', async () => {
    const applyRes = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${seekerToken}`)
      .send({
        job_id: createdJobId,
        resume_id: createdResumeId,
        cover_note: 'Passionate about automated SQA.',
      });
    expect(applyRes.status).toBe(201);
    createdAppId = applyRes.body.application.id;

    const dupRes = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${seekerToken}`)
      .send({ job_id: createdJobId, resume_id: createdResumeId });
    expect(dupRes.status).toBe(409);

    const jobsList = await request(app).get('/api/jobs?status=closed');
    const closedJob = jobsList.body.jobs[0];
    expect(closedJob).toBeTruthy();

    const closedApply = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${seekerToken}`)
      .send({ job_id: closedJob.id });
    expect(closedApply.status).toBe(400);
  });

  it('Updates application status/notes and rejects invalid status enum', async () => {
    const badStatus = await request(app)
      .patch(`/api/applications/${createdAppId}`)
      .set('Authorization', `Bearer ${seekerToken}`)
      .send({ status: 'hired-magic' });
    expect(badStatus.status).toBe(400);

    const okRes = await request(app)
      .patch(`/api/applications/${createdAppId}`)
      .set('Authorization', `Bearer ${recruiterToken}`)
      .send({ status: 'interview', interview_date: '2027-01-10', notes: 'Strong automation portfolio.' });
    expect(okRes.status).toBe(200);
    expect(okRes.body.application.status).toBe('interview');
    expect(okRes.body.application.interview_date).toBe('2027-01-10');
  });

  it('Returns accurate dashboard analytics for both seeker and recruiter', async () => {
    const seekerDash = await request(app)
      .get('/api/dashboard/summary')
      .set('Authorization', `Bearer ${seekerToken}`);
    expect(seekerDash.status).toBe(200);
    expect(seekerDash.body.role).toBe('seeker');
    expect(seekerDash.body.stats.totalApplications).toBeGreaterThanOrEqual(6);

    const recDash = await request(app)
      .get('/api/dashboard/summary')
      .set('Authorization', `Bearer ${recruiterToken}`);
    expect(recDash.status).toBe(200);
    expect(recDash.body.role).toBe('recruiter');
    expect(recDash.body.stats.postedJobs).toBeGreaterThanOrEqual(8);
  });

  it('Handles cleanup: withdraws application, deletes test resume & test job, returns 404 on unknown route', async () => {
    const delApp = await request(app)
      .delete(`/api/applications/${createdAppId}`)
      .set('Authorization', `Bearer ${seekerToken}`);
    expect(delApp.status).toBe(200);

    const delResume = await request(app)
      .delete(`/api/resumes/${createdResumeId}`)
      .set('Authorization', `Bearer ${seekerToken}`);
    expect(delResume.status).toBe(200);

    const delJob = await request(app)
      .delete(`/api/jobs/${createdJobId}`)
      .set('Authorization', `Bearer ${recruiterToken}`);
    expect(delJob.status).toBe(200);

    const notFound = await request(app).get('/api/unknown-endpoint');
    expect(notFound.status).toBe(404);
  });
});
