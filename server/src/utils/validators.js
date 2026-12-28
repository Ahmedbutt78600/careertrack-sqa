export const VALID_ROLES = ['seeker', 'recruiter'];
export const VALID_JOB_TYPES = ['Full-time', 'Part-time', 'Internship', 'Remote', 'Contract'];
export const VALID_JOB_STATUSES = ['open', 'closed'];
export const VALID_APP_STATUSES = ['saved', 'applied', 'interview', 'offer', 'rejected'];
export const ALLOWED_RESUME_EXTENSIONS = ['.pdf', '.doc', '.docx', '.txt'];

export function isValidEmail(email) {
  if (typeof email !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function validateRegistrationInput({ fullName, email, password, role }) {
  const errors = [];
  if (!fullName || typeof fullName !== 'string' || fullName.trim().length < 2) {
    errors.push('Full name must be at least 2 characters.');
  }
  if (!isValidEmail(email)) {
    errors.push('A valid email address is required.');
  }
  if (!password || typeof password !== 'string' || password.length < 8) {
    errors.push('Password must be at least 8 characters long.');
  }
  if (role && !VALID_ROLES.includes(role)) {
    errors.push('Role must be either "seeker" or "recruiter".');
  }
  return errors;
}

export function validateJobInput(body, partial = false) {
  const errors = [];
  if (!partial || body.title !== undefined) {
    if (!body.title || String(body.title).trim().length < 3) {
      errors.push('Job title must be at least 3 characters.');
    }
  }
  if (!partial || body.company !== undefined) {
    if (!body.company || String(body.company).trim().length < 2) {
      errors.push('Company name is required.');
    }
  }
  if (!partial || body.location !== undefined) {
    if (!body.location || String(body.location).trim().length < 2) {
      errors.push('Location is required.');
    }
  }
  if (!partial || body.job_type !== undefined) {
    if (!VALID_JOB_TYPES.includes(body.job_type)) {
      errors.push(`Job type must be one of: ${VALID_JOB_TYPES.join(', ')}.`);
    }
  }
  if (!partial || body.category !== undefined) {
    if (!body.category || String(body.category).trim().length < 2) {
      errors.push('Category is required.');
    }
  }
  if (!partial || body.description !== undefined) {
    if (!body.description || String(body.description).trim().length < 10) {
      errors.push('Description must be at least 10 characters.');
    }
  }
  if (body.status !== undefined && !VALID_JOB_STATUSES.includes(body.status)) {
    errors.push('Status must be either "open" or "closed".');
  }
  return errors;
}

export function isAllowedResumeExtension(filename) {
  if (typeof filename !== 'string') return false;
  const lower = filename.toLowerCase();
  return ALLOWED_RESUME_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

export function sanitizeString(value) {
  if (typeof value !== 'string') return '';
  return value.trim();
}
