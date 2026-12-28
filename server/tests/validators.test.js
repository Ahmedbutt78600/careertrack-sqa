import { describe, expect, it } from 'vitest';
import {
  isAllowedResumeExtension,
  isValidEmail,
  sanitizeString,
  validateJobInput,
  validateRegistrationInput,
} from '../src/utils/validators.js';

describe('Unit Tests — Input Validators', () => {
  it('accepts valid email addresses and rejects malformed ones', () => {
    expect(isValidEmail('ahmed@careertrack.test')).toBe(true);
    expect(isValidEmail('  farah.qa@iu.edu.pk  ')).toBe(true);
    expect(isValidEmail('not-an-email')).toBe(false);
    expect(isValidEmail('missing@domain')).toBe(false);
    expect(isValidEmail('')).toBe(false);
    expect(isValidEmail(null)).toBe(false);
  });

  it('validates registration inputs accurately', () => {
    expect(
      validateRegistrationInput({
        fullName: 'Abdul Ahad',
        email: 'ahad@careertrack.test',
        password: 'Password123!',
        role: 'seeker',
      }),
    ).toEqual([]);

    const errors = validateRegistrationInput({
      fullName: 'A',
      email: 'bad',
      password: '123',
      role: 'superadmin',
    });
    expect(errors.length).toBe(4);
  });

  it('validates job input for full and partial updates', () => {
    const fullErrors = validateJobInput({
      title: 'QA Engineer',
      company: 'TechNova',
      location: 'Karachi',
      job_type: 'Full-time',
      category: 'Quality Assurance',
      description: 'Write automated Playwright and Supertest test cases.',
    });
    expect(fullErrors).toEqual([]);

    expect(validateJobInput({ status: 'archived' }, true).length).toBe(1);
    expect(validateJobInput({ status: 'closed' }, true)).toEqual([]);
  });

  it('whitelists safe resume file extensions only', () => {
    expect(isAllowedResumeExtension('resume.pdf')).toBe(true);
    expect(isAllowedResumeExtension('CV_2027.DOCX')).toBe(true);
    expect(isAllowedResumeExtension('cv.doc')).toBe(true);
    expect(isAllowedResumeExtension('cv.txt')).toBe(true);
    expect(isAllowedResumeExtension('malware.exe')).toBe(false);
    expect(isAllowedResumeExtension('script.js')).toBe(false);
    expect(isAllowedResumeExtension('photo.png')).toBe(false);
  });

  it('trims strings safely and ignores non-string inputs', () => {
    expect(sanitizeString('  CareerTrack  ')).toBe('CareerTrack');
    expect(sanitizeString(undefined)).toBe('');
    expect(sanitizeString(123)).toBe('');
  });
});
