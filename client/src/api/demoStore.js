// Lightweight browser-persisted demo store used automatically when deployed
// on Vercel without an external backend URL (VITE_API_URL).
// Local development & automated tests always use the real Express + SQLite API.

const STORE_KEY = 'careertrack_demo_store_v1';

function nowIso() {
  return new Date().toISOString().replace('T', ' ').slice(0, 19);
}

function createInitialState() {
  return {
    nextIds: { user: 3, resume: 3, job: 8, application: 6 },
    users: [
      {
        id: 1,
        full_name: 'Muhammad Ahmed',
        email: 'seeker@careertrack.test',
        password: 'Password123!',
        role: 'seeker',
        headline: 'Software Engineering & SQA Graduate | React, Node.js, Playwright',
        created_at: nowIso(),
      },
      {
        id: 2,
        full_name: 'Farah Shahbaz',
        email: 'recruiter@careertrack.test',
        password: 'Password123!',
        role: 'recruiter',
        headline: 'Talent Acquisition Lead @ TechNova Systems',
        created_at: nowIso(),
      },
    ],
    resumes: [
      {
        id: 1,
        user_id: 1,
        title: 'SQA Automation Resume',
        version_label: 'v2.1',
        skills_tags: 'Playwright, Postman, Vitest, Jira',
        original_name: 'Muhammad_Ahmed_SQA_v2.1.txt',
        mime_type: 'text/plain',
        file_size: 284,
        is_default: 1,
        created_at: nowIso(),
        content: 'MUHAMMAD AHMED - Junior SQA Engineer\nSkills: Playwright, Vitest, Supertest, Postman, SQL, Jira Scrum',
      },
      {
        id: 2,
        user_id: 1,
        title: 'Full-Stack Developer Resume',
        version_label: 'v1.4',
        skills_tags: 'React, Node.js, Express, SQLite',
        original_name: 'Muhammad_Ahmed_FullStack_v1.4.txt',
        mime_type: 'text/plain',
        file_size: 256,
        is_default: 0,
        created_at: nowIso(),
        content: 'MUHAMMAD AHMED - Junior Full-Stack Developer\nSkills: React, Vite, Tailwind CSS, Express.js, SQLite',
      },
    ],
    jobs: [
      {
        id: 1,
        posted_by: 2,
        title: 'Junior SQA Automation Engineer',
        company: 'TechNova Systems',
        location: 'Karachi',
        job_type: 'Full-time',
        category: 'Quality Assurance',
        salary_range: 'PKR 80,000 - 120,000',
        description: 'Design, build, and maintain automated UI and API test suites using Playwright and Postman for our SaaS hiring platform.',
        requirements: 'Playwright or Selenium, Postman, REST API testing, Agile/Jira basics.',
        status: 'open',
        created_at: nowIso(),
      },
      {
        id: 2,
        posted_by: 2,
        title: 'Frontend React Developer',
        company: 'PixelCraft Labs',
        location: 'Remote',
        job_type: 'Remote',
        category: 'Engineering',
        salary_range: 'PKR 120,000 - 180,000',
        description: 'Build responsive, accessible dashboards and tracking workflows with React, Vite, and Tailwind CSS.',
        requirements: 'React hooks, REST integration, Tailwind CSS, Git workflows.',
        status: 'open',
        created_at: nowIso(),
      },
      {
        id: 3,
        posted_by: 2,
        title: 'Backend Node.js Engineer',
        company: 'CloudBridge Pakistan',
        location: 'Lahore',
        job_type: 'Full-time',
        category: 'Engineering',
        salary_range: 'PKR 130,000 - 190,000',
        description: 'Develop scalable REST APIs using Express.js and SQL databases with automated integration test coverage.',
        requirements: 'Node.js, Express, SQL, JWT auth, Supertest/Jest.',
        status: 'open',
        created_at: nowIso(),
      },
      {
        id: 4,
        posted_by: 2,
        title: 'QA Analyst Intern',
        company: 'FinPulse Technologies',
        location: 'Karachi',
        job_type: 'Internship',
        category: 'Quality Assurance',
        salary_range: 'PKR 35,000 - 50,000',
        description: 'Assist senior QA engineers in test planning, RTM preparation, regression runs, and Jira defect tracking.',
        requirements: 'SDLC/STLC fundamentals, test case design, Jira Scrum.',
        status: 'open',
        created_at: nowIso(),
      },
      {
        id: 5,
        posted_by: 2,
        title: 'Associate Product Analyst',
        company: 'Skyline Digital',
        location: 'Islamabad',
        job_type: 'Full-time',
        category: 'Product',
        salary_range: 'PKR 90,000 - 130,000',
        description: 'Translate stakeholder requirements into crisp BRD/FSD documentation, user stories, and acceptance criteria.',
        requirements: 'BRD/FSD writing, Jira backlog grooming, SQL basics.',
        status: 'open',
        created_at: nowIso(),
      },
      {
        id: 6,
        posted_by: 2,
        title: 'Part-Time Test Automation Specialist',
        company: 'VeriSoft Solutions',
        location: 'Remote',
        job_type: 'Part-time',
        category: 'Quality Assurance',
        salary_range: 'PKR 60,000 - 85,000',
        description: 'Convert manual regression checklists into fast CI-ready Playwright and Vitest test scripts.',
        requirements: 'Playwright, GitHub Actions, JavaScript.',
        status: 'open',
        created_at: nowIso(),
      },
      {
        id: 7,
        posted_by: 2,
        title: 'Legacy Manual Tester (Archived)',
        company: 'OldTech Corp',
        location: 'Karachi',
        job_type: 'Contract',
        category: 'Quality Assurance',
        salary_range: 'PKR 70,000',
        description: 'Historical contract position kept closed to verify that applying to closed jobs is rejected.',
        requirements: 'Manual testing experience.',
        status: 'closed',
        created_at: nowIso(),
      },
    ],
    applications: [
      {
        id: 1,
        job_id: 1,
        user_id: 1,
        resume_id: 1,
        status: 'interview',
        cover_note: 'Excited to contribute Playwright and API automation expertise to TechNova.',
        notes: 'Technical round scheduled with QA Lead. Review Postman assertions & Playwright fixtures.',
        interview_date: '2027-01-05',
        applied_at: nowIso(),
        updated_at: nowIso(),
      },
      {
        id: 2,
        job_id: 2,
        user_id: 1,
        resume_id: 2,
        status: 'applied',
        cover_note: 'Built CareerTrack in React + Tailwind CSS with automated UI tests.',
        notes: 'Follow up in 5 business days if no update.',
        interview_date: '',
        applied_at: nowIso(),
        updated_at: nowIso(),
      },
      {
        id: 3,
        job_id: 4,
        user_id: 1,
        resume_id: 1,
        status: 'offer',
        cover_note: 'Strong academic background in BRD, FSD, RTM, and automated testing.',
        notes: 'Verbal offer received — review internship schedule before signing.',
        interview_date: '2027-01-08',
        applied_at: nowIso(),
        updated_at: nowIso(),
      },
      {
        id: 4,
        job_id: 5,
        user_id: 1,
        resume_id: 2,
        status: 'saved',
        cover_note: '',
        notes: 'Need to tailor resume highlighting BRD/FSD skills.',
        interview_date: '',
        applied_at: nowIso(),
        updated_at: nowIso(),
      },
      {
        id: 5,
        job_id: 3,
        user_id: 1,
        resume_id: 2,
        status: 'rejected',
        cover_note: 'Applied with full-stack Express portfolio project.',
        notes: 'Feedback: wanted 2+ years production Node.js experience.',
        interview_date: '',
        applied_at: nowIso(),
        updated_at: nowIso(),
      },
    ],
    saved_jobs: [
      { user_id: 1, job_id: 5 },
      { user_id: 1, job_id: 6 },
    ],
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage errors
  }
  const init = createInitialState();
  localStorage.setItem(STORE_KEY, JSON.stringify(init));
  return init;
}

function saveState(state) {
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
}

function publicUser(user) {
  const { password, ...rest } = user;
  return rest;
}

function currentUserFromToken(state, token) {
  if (!token || !token.startsWith('demo:')) return null;
  const id = Number(token.split(':')[1]);
  return state.users.find((u) => u.id === id) || null;
}

export async function demoRequest(path, { method = 'GET', body, token } = {}) {
  const state = loadState();
  const [pathname, queryStr] = path.split('?');
  const params = new URLSearchParams(queryStr || '');
  const user = currentUserFromToken(state, token);

  const fail = (status, error) => {
    const err = new Error(error);
    err.status = status;
    throw err;
  };

  // Auth
  if (pathname === '/auth/login' && method === 'POST') {
    const row = state.users.find((u) => u.email === String(body.email || '').trim().toLowerCase());
    if (!row || row.password !== body.password) fail(401, 'Invalid email or password.');
    return { token: `demo:${row.id}`, user: publicUser(row) };
  }

  if (pathname === '/auth/register' && method === 'POST') {
    const email = String(body.email || '').trim().toLowerCase();
    const fullName = String(body.fullName || '').trim();
    if (fullName.length < 2) fail(400, 'Full name must be at least 2 characters.');
    if (!email.includes('@')) fail(400, 'A valid email address is required.');
    if (String(body.password || '').length < 8) fail(400, 'Password must be at least 8 characters long.');
    if (state.users.some((u) => u.email === email)) fail(409, 'An account with this email already exists.');
    const newUser = {
      id: state.nextIds.user++,
      full_name: fullName,
      email,
      password: body.password,
      role: body.role === 'recruiter' ? 'recruiter' : 'seeker',
      headline: body.headline || '',
      created_at: nowIso(),
    };
    state.users.push(newUser);
    saveState(state);
    return { token: `demo:${newUser.id}`, user: publicUser(newUser) };
  }

  if (pathname === '/auth/me' && method === 'GET') {
    if (!user) fail(401, 'Authentication required.');
    return { user: publicUser(user) };
  }

  // Dashboard
  if (pathname === '/dashboard/summary' && method === 'GET') {
    if (!user) fail(401, 'Authentication required.');
    const statusCounts = { saved: 0, applied: 0, interview: 0, offer: 0, rejected: 0 };
    if (user.role === 'seeker') {
      const apps = state.applications.filter((a) => a.user_id === user.id);
      apps.forEach((a) => (statusCounts[a.status] += 1));
      const enrich = (a) => {
        const j = state.jobs.find((job) => job.id === a.job_id);
        return { ...a, job_title: j?.title || '', company: j?.company || '' };
      };
      return {
        role: 'seeker',
        stats: {
          totalApplications: apps.length,
          activeInterviews: statusCounts.interview,
          offers: statusCounts.offer,
          savedJobs: state.saved_jobs.filter((s) => s.user_id === user.id).length,
          resumes: state.resumes.filter((r) => r.user_id === user.id).length,
          openJobs: state.jobs.filter((j) => j.status === 'open').length,
        },
        statusCounts,
        upcomingInterviews: apps.filter((a) => a.interview_date).map(enrich).slice(0, 5),
        recentActivity: [...apps].reverse().map(enrich).slice(0, 6),
      };
    }

    const myJobs = state.jobs.filter((j) => j.posted_by === user.id);
    const myJobIds = new Set(myJobs.map((j) => j.id));
    const apps = state.applications.filter((a) => myJobIds.has(a.job_id));
    apps.forEach((a) => (statusCounts[a.status] += 1));
    return {
      role: 'recruiter',
      stats: {
        postedJobs: myJobs.length,
        openJobs: myJobs.filter((j) => j.status === 'open').length,
        totalApplicants: apps.length,
        activeInterviews: statusCounts.interview,
        offers: statusCounts.offer,
      },
      statusCounts,
      upcomingInterviews: [],
      recentActivity: [...apps]
        .reverse()
        .slice(0, 6)
        .map((a) => {
          const j = state.jobs.find((job) => job.id === a.job_id);
          const u = state.users.find((usr) => usr.id === a.user_id);
          return { ...a, job_title: j?.title || '', company: j?.company || '', applicant_name: u?.full_name || '' };
        }),
    };
  }

  // Resumes
  if (pathname === '/resumes' && method === 'GET') {
    if (!user || user.role !== 'seeker') fail(403, 'Seeker access only.');
    const resumes = state.resumes
      .filter((r) => r.user_id === user.id)
      .sort((a, b) => b.is_default - a.is_default || b.id - a.id);
    return { resumes };
  }

  if (pathname === '/resumes' && method === 'POST') {
    if (!user || user.role !== 'seeker') fail(403, 'Seeker access only.');
    const title = String(body.get('title') || '').trim();
    const versionLabel = String(body.get('version_label') || 'v1.0').trim();
    const skillsTags = String(body.get('skills_tags') || '').trim();
    const file = body.get('file');
    if (title.length < 2) fail(400, 'Resume title must be at least 2 characters.');
    if (!file) fail(400, 'Please attach a resume file.');
    if (!/\.(pdf|docx?|txt)$/i.test(file.name)) {
      fail(400, 'Invalid file type. Allowed types: .pdf, .doc, .docx, .txt');
    }
    if (file.size > 5 * 1024 * 1024) fail(413, 'File is too large. Maximum allowed size is 5 MB.');
    const userResumes = state.resumes.filter((r) => r.user_id === user.id);
    const isDefault = userResumes.length === 0 || body.get('is_default') === 'true' ? 1 : 0;
    if (isDefault) userResumes.forEach((r) => (r.is_default = 0));
    const newResume = {
      id: state.nextIds.resume++,
      user_id: user.id,
      title,
      version_label: versionLabel,
      skills_tags: skillsTags,
      original_name: file.name,
      mime_type: file.type || 'text/plain',
      file_size: file.size,
      is_default: isDefault,
      created_at: nowIso(),
      content: `Demo stored resume metadata for ${file.name} (${title})`,
    };
    state.resumes.push(newResume);
    saveState(state);
    return { resume: newResume };
  }

  const defMatch = pathname.match(/^\/resumes\/(\d+)\/default$/);
  if (defMatch && method === 'PATCH') {
    const id = Number(defMatch[1]);
    const mine = state.resumes.filter((r) => r.user_id === user?.id);
    const target = mine.find((r) => r.id === id);
    if (!target) fail(404, 'Resume not found.');
    mine.forEach((r) => (r.is_default = r.id === id ? 1 : 0));
    saveState(state);
    return { resume: target };
  }

  const delResMatch = pathname.match(/^\/resumes\/(\d+)$/);
  if (delResMatch && method === 'DELETE') {
    const id = Number(delResMatch[1]);
    state.resumes = state.resumes.filter((r) => !(r.id === id && r.user_id === user?.id));
    saveState(state);
    return { message: 'Resume deleted successfully.' };
  }

  // Jobs
  if (pathname === '/jobs' && method === 'GET') {
    let rows = [...state.jobs];
    const q = (params.get('q') || '').toLowerCase();
    const loc = (params.get('location') || '').toLowerCase();
    const jobType = params.get('job_type') || '';
    const category = params.get('category') || '';
    const status = params.get('status') || '';
    if (q) rows = rows.filter((j) => `${j.title} ${j.company} ${j.description}`.toLowerCase().includes(q));
    if (loc) rows = rows.filter((j) => j.location.toLowerCase().includes(loc));
    if (jobType) rows = rows.filter((j) => j.job_type === jobType);
    if (category) rows = rows.filter((j) => j.category === category);
    if (status) rows = rows.filter((j) => j.status === status);
    if (params.get('mine') === 'true' && user?.role === 'recruiter') {
      rows = rows.filter((j) => j.posted_by === user.id);
    }

    const jobs = rows.reverse().map((j) => {
      const app = user?.role === 'seeker' ? state.applications.find((a) => a.job_id === j.id && a.user_id === user.id) : null;
      return {
        ...j,
        recruiter_name: state.users.find((u) => u.id === j.posted_by)?.full_name || 'Recruiter',
        applicant_count: state.applications.filter((a) => a.job_id === j.id).length,
        is_saved: Boolean(user?.role === 'seeker' && state.saved_jobs.some((s) => s.user_id === user.id && s.job_id === j.id)),
        application_id: app?.id || null,
        application_status: app?.status || null,
      };
    });
    return { jobs };
  }

  if (pathname === '/jobs' && method === 'POST') {
    if (!user || user.role !== 'recruiter') fail(403, 'Recruiter access only.');
    const job = {
      id: state.nextIds.job++,
      posted_by: user.id,
      title: body.title,
      company: body.company,
      location: body.location,
      job_type: body.job_type,
      category: body.category,
      salary_range: body.salary_range || 'Negotiable',
      description: body.description,
      requirements: body.requirements || '',
      status: body.status || 'open',
      created_at: nowIso(),
    };
    state.jobs.push(job);
    saveState(state);
    return { job };
  }

  const jobSaveMatch = pathname.match(/^\/jobs\/(\d+)\/save$/);
  if (jobSaveMatch && method === 'POST') {
    if (!user || user.role !== 'seeker') fail(403, 'Seeker access only.');
    const jobId = Number(jobSaveMatch[1]);
    const idx = state.saved_jobs.findIndex((s) => s.user_id === user.id && s.job_id === jobId);
    if (idx >= 0) {
      state.saved_jobs.splice(idx, 1);
      saveState(state);
      return { saved: false };
    }
    state.saved_jobs.push({ user_id: user.id, job_id: jobId });
    saveState(state);
    return { saved: true };
  }

  const jobIdMatch = pathname.match(/^\/jobs\/(\d+)$/);
  if (jobIdMatch && method === 'PUT') {
    const id = Number(jobIdMatch[1]);
    const job = state.jobs.find((j) => j.id === id);
    if (!job) fail(404, 'Job not found.');
    Object.assign(job, body);
    saveState(state);
    return { job };
  }
  if (jobIdMatch && method === 'DELETE') {
    const id = Number(jobIdMatch[1]);
    state.jobs = state.jobs.filter((j) => j.id !== id);
    state.applications = state.applications.filter((a) => a.job_id !== id);
    saveState(state);
    return { message: 'Job deleted successfully.' };
  }

  // Applications
  if (pathname === '/applications' && method === 'GET') {
    if (!user) fail(401, 'Authentication required.');
    const statusFilter = params.get('status') || '';
    const jobIdFilter = params.get('job_id') ? Number(params.get('job_id')) : null;
    let list = [...state.applications];
    if (user.role === 'seeker') {
      list = list.filter((a) => a.user_id === user.id);
    } else {
      const myJobIds = new Set(state.jobs.filter((j) => j.posted_by === user.id).map((j) => j.id));
      list = list.filter((a) => myJobIds.has(a.job_id));
    }
    if (statusFilter) list = list.filter((a) => a.status === statusFilter);
    if (jobIdFilter) list = list.filter((a) => a.job_id === jobIdFilter);

    const applications = list.reverse().map((a) => {
      const j = state.jobs.find((job) => job.id === a.job_id);
      const u = state.users.find((usr) => usr.id === a.user_id);
      const r = state.resumes.find((res) => res.id === a.resume_id);
      return {
        ...a,
        job_title: j?.title || '',
        company: j?.company || '',
        location: j?.location || '',
        job_type: j?.job_type || '',
        salary_range: j?.salary_range || '',
        applicant_name: u?.full_name || '',
        applicant_email: u?.email || '',
        applicant_headline: u?.headline || '',
        resume_title: r?.title || '',
        resume_version: r?.version_label || '',
        resume_name: r?.original_name || '',
      };
    });
    return { applications };
  }

  if (pathname === '/applications' && method === 'POST') {
    if (!user || user.role !== 'seeker') fail(403, 'Seeker access only.');
    const job = state.jobs.find((j) => j.id === Number(body.job_id));
    if (!job) fail(404, 'Job not found.');
    if ((body.status || 'applied') !== 'saved' && job.status === 'closed') {
      fail(400, 'This job is closed and no longer accepting applications.');
    }
    if (state.applications.some((a) => a.job_id === job.id && a.user_id === user.id)) {
      fail(409, 'You have already tracked or applied to this job.');
    }
    const app = {
      id: state.nextIds.application++,
      job_id: job.id,
      user_id: user.id,
      resume_id: body.resume_id ? Number(body.resume_id) : state.resumes.find((r) => r.user_id === user.id)?.id || null,
      status: body.status || 'applied',
      cover_note: body.cover_note || '',
      notes: body.notes || '',
      interview_date: '',
      applied_at: nowIso(),
      updated_at: nowIso(),
    };
    state.applications.push(app);
    saveState(state);
    return { application: app };
  }

  const appIdMatch = pathname.match(/^\/applications\/(\d+)$/);
  if (appIdMatch && method === 'PATCH') {
    const id = Number(appIdMatch[1]);
    const app = state.applications.find((a) => a.id === id);
    if (!app) fail(404, 'Application not found.');
    Object.assign(app, body, { updated_at: nowIso() });
    saveState(state);
    return { application: app };
  }
  if (appIdMatch && method === 'DELETE') {
    const id = Number(appIdMatch[1]);
    state.applications = state.applications.filter((a) => !(a.id === id && a.user_id === user?.id));
    saveState(state);
    return { message: 'Application removed successfully.' };
  }

  fail(404, 'Demo endpoint not found.');
}

export function getDemoResumeContent(id) {
  const state = loadState();
  return state.resumes.find((r) => r.id === Number(id));
}
