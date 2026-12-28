import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { DatabaseSync } from 'node:sqlite';
import { config } from './config.js';

let dbInstance = null;

export function getDb() {
  if (dbInstance) return dbInstance;

  const dbDir = path.dirname(config.dbPath);
  if (config.dbPath !== ':memory:') {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  dbInstance = new DatabaseSync(config.dbPath);
  dbInstance.exec('PRAGMA foreign_keys = ON;');
  initializeSchema(dbInstance);
  seedIfEmpty(dbInstance);
  return dbInstance;
}

export function closeDb() {
  if (dbInstance) {
    try {
      dbInstance.close();
    } catch {
      // ignore close errors
    }
    dbInstance = null;
  }
}

export function resetDbForTests(customPath) {
  closeDb();
  if (customPath) config.dbPath = customPath;
  return getDb();
}

function initializeSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('seeker', 'recruiter')) DEFAULT 'seeker',
      headline TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS resumes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      version_label TEXT NOT NULL DEFAULT 'v1.0',
      skills_tags TEXT NOT NULL DEFAULT '',
      original_name TEXT NOT NULL,
      stored_filename TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      file_size INTEGER NOT NULL,
      is_default INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      posted_by INTEGER NOT NULL,
      title TEXT NOT NULL,
      company TEXT NOT NULL,
      location TEXT NOT NULL,
      job_type TEXT NOT NULL CHECK(job_type IN ('Full-time', 'Part-time', 'Internship', 'Remote', 'Contract')),
      category TEXT NOT NULL,
      salary_range TEXT DEFAULT 'Negotiable',
      description TEXT NOT NULL,
      requirements TEXT DEFAULT '',
      status TEXT NOT NULL CHECK(status IN ('open', 'closed')) DEFAULT 'open',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (posted_by) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      job_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      resume_id INTEGER,
      status TEXT NOT NULL CHECK(status IN ('saved', 'applied', 'interview', 'offer', 'rejected')) DEFAULT 'applied',
      cover_note TEXT DEFAULT '',
      notes TEXT DEFAULT '',
      interview_date TEXT DEFAULT '',
      applied_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(job_id, user_id),
      FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS saved_jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      job_id INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, job_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE
    );
  `);
}

function seedIfEmpty(db) {
  const count = db.prepare('SELECT COUNT(*) AS count FROM users').get().count;
  if (count > 0) return;

  const passwordHash = bcrypt.hashSync('Password123!', 10);

  const insertUser = db.prepare(`
    INSERT INTO users (full_name, email, password_hash, role, headline)
    VALUES (?, ?, ?, ?, ?)
  `);

  const seekerId = Number(
    insertUser.run(
      'Muhammad Ahmed',
      'seeker@careertrack.test',
      passwordHash,
      'seeker',
      'Software Engineering & SQA Graduate | React, Node.js, Playwright',
    ).lastInsertRowid,
  );

  const recruiterId = Number(
    insertUser.run(
      'Farah Shahbaz',
      'recruiter@careertrack.test',
      passwordHash,
      'recruiter',
      'Talent Acquisition Lead @ TechNova Systems',
    ).lastInsertRowid,
  );

  // Create sample resume files on disk so downloads work out of the box
  fs.mkdirSync(config.uploadDir, { recursive: true });
  const sample1Name = 'seed-resume-sqa.txt';
  const sample2Name = 'seed-resume-fullstack.txt';
  const sample1Content = [
    'MUHAMMAD AHMED',
    'Email: seeker@careertrack.test | Karachi, Pakistan',
    'Role: Junior SQA Engineer / Automation Tester',
    '',
    'SKILLS: Playwright, Vitest, Supertest, Postman, SQL, React, Node.js, Jira Scrum',
    'PROJECT: CareerTrack — Job Application & Resume Tracking System (Iqra University)',
  ].join('\n');
  const sample2Content = [
    'MUHAMMAD AHMED',
    'Email: seeker@careertrack.test | Karachi, Pakistan',
    'Role: Junior Full-Stack Developer',
    '',
    'SKILLS: JavaScript, React, Vite, Tailwind CSS, Express.js, SQLite, Git, CI/CD',
    'EXPERIENCE: Built CareerTrack with REST APIs and automated end-to-end tests.',
  ].join('\n');

  fs.writeFileSync(path.join(config.uploadDir, sample1Name), sample1Content);
  fs.writeFileSync(path.join(config.uploadDir, sample2Name), sample2Content);

  const insertResume = db.prepare(`
    INSERT INTO resumes (user_id, title, version_label, skills_tags, original_name, stored_filename, mime_type, file_size, is_default)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const sqaResumeId = Number(
    insertResume.run(
      seekerId,
      'SQA Automation Resume',
      'v2.1',
      'Playwright, Postman, Vitest, Jira',
      'Muhammad_Ahmed_SQA_v2.1.txt',
      sample1Name,
      'text/plain',
      Buffer.byteLength(sample1Content),
      1,
    ).lastInsertRowid,
  );

  const devResumeId = Number(
    insertResume.run(
      seekerId,
      'Full-Stack Developer Resume',
      'v1.4',
      'React, Node.js, Express, SQLite',
      'Muhammad_Ahmed_FullStack_v1.4.txt',
      sample2Name,
      'text/plain',
      Buffer.byteLength(sample2Content),
      0,
    ).lastInsertRowid,
  );

  const insertJob = db.prepare(`
    INSERT INTO jobs (posted_by, title, company, location, job_type, category, salary_range, description, requirements, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const seedJobs = [
    [
      recruiterId,
      'Junior SQA Automation Engineer',
      'TechNova Systems',
      'Karachi',
      'Full-time',
      'Quality Assurance',
      'PKR 80,000 - 120,000',
      'Design, build, and maintain automated UI and API test suites using Playwright and Postman for our SaaS hiring platform.',
      'Playwright or Selenium, Postman, REST API testing, Agile/Jira basics, clear bug reporting.',
      'open',
    ],
    [
      recruiterId,
      'Frontend React Developer',
      'PixelCraft Labs',
      'Remote',
      'Remote',
      'Engineering',
      'PKR 120,000 - 180,000',
      'Build responsive, accessible dashboards and tracking workflows with React, Vite, and Tailwind CSS.',
      'React hooks, REST integration, Tailwind CSS, Git workflows, basic unit testing.',
      'open',
    ],
    [
      recruiterId,
      'Backend Node.js Engineer',
      'CloudBridge Pakistan',
      'Lahore',
      'Full-time',
      'Engineering',
      'PKR 130,000 - 190,000',
      'Develop scalable REST APIs using Express.js and SQL databases with automated integration test coverage.',
      'Node.js, Express, SQL, JWT auth, Supertest/Jest, Docker fundamentals.',
      'open',
    ],
    [
      recruiterId,
      'QA Analyst Intern',
      'FinPulse Technologies',
      'Karachi',
      'Internship',
      'Quality Assurance',
      'PKR 35,000 - 50,000',
      'Assist senior QA engineers in test planning, RTM preparation, regression runs, and Jira defect tracking.',
      'SDLC/STLC fundamentals, test case design, Jira Scrum, attention to detail.',
      'open',
    ],
    [
      recruiterId,
      'Associate Product Analyst',
      'Skyline Digital',
      'Islamabad',
      'Full-time',
      'Product',
      'PKR 90,000 - 130,000',
      'Translate stakeholder requirements into crisp BRD/FSD documentation, user stories, and acceptance criteria.',
      'BRD/FSD writing, Jira backlog grooming, SQL basics, strong communication.',
      'open',
    ],
    [
      recruiterId,
      'Part-Time Test Automation Specialist',
      'VeriSoft Solutions',
      'Remote',
      'Part-time',
      'Quality Assurance',
      'PKR 60,000 - 85,000',
      'Convert manual regression checklists into fast CI-ready Playwright and Vitest test scripts.',
      'Playwright, CI/CD (GitHub Actions), JavaScript/TypeScript.',
      'open',
    ],
    [
      recruiterId,
      'Legacy Manual Tester (Archived)',
      'OldTech Corp',
      'Karachi',
      'Contract',
      'Quality Assurance',
      'PKR 70,000',
      'Historical contract position kept closed to verify that applying to closed jobs is rejected.',
      'Manual testing experience.',
      'closed',
    ],
  ];

  const jobIds = seedJobs.map((job) => Number(insertJob.run(...job).lastInsertRowid));

  const insertApp = db.prepare(`
    INSERT INTO applications (job_id, user_id, resume_id, status, cover_note, notes, interview_date)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  insertApp.run(
    jobIds[0],
    seekerId,
    sqaResumeId,
    'interview',
    'Excited to contribute Playwright and API automation expertise to TechNova.',
    'Technical round scheduled with QA Lead. Review Postman assertions & Playwright fixtures.',
    '2027-01-05',
  );
  insertApp.run(
    jobIds[1],
    seekerId,
    devResumeId,
    'applied',
    'Built CareerTrack in React + Tailwind CSS with automated UI tests.',
    'Follow up in 5 business days if no update.',
    '',
  );
  insertApp.run(
    jobIds[3],
    seekerId,
    sqaResumeId,
    'offer',
    'Strong academic background in BRD, FSD, RTM, and automated testing.',
    'Verbal offer received — review internship schedule before signing.',
    '2027-01-08',
  );
  insertApp.run(
    jobIds[4],
    seekerId,
    devResumeId,
    'saved',
    '',
    'Need to tailor resume highlighting BRD/FSD skills.',
    '',
  );
  insertApp.run(
    jobIds[2],
    seekerId,
    devResumeId,
    'rejected',
    'Applied with full-stack Express portfolio project.',
    'Feedback: wanted 2+ years production Node.js experience.',
    '',
  );

  db.prepare('INSERT INTO saved_jobs (user_id, job_id) VALUES (?, ?)').run(seekerId, jobIds[4]);
  db.prepare('INSERT INTO saved_jobs (user_id, job_id) VALUES (?, ?)').run(seekerId, jobIds[5]);
}
