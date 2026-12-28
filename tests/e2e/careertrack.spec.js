import { expect, test } from '@playwright/test';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

test.describe('CareerTrack — End-to-End Automated UI Tests', () => {
  test('shows error message for invalid credentials', async ({ page }) => {
    await page.goto('/login', { waitUntil: 'domcontentloaded' });
    await page.getByTestId('login-email').fill('seeker@careertrack.test');
    await page.getByTestId('login-password').fill('WrongPass123!');
    await page.getByTestId('login-submit').click();
    await expect(page.getByTestId('login-error')).toBeVisible();
    await expect(page.getByTestId('login-error')).toContainText('Invalid email or password');
  });

  test('Job Seeker completes login, dashboard check, resume upload/delete, job search, and tracker view', async ({
    page,
  }) => {
    await page.goto('/login', { waitUntil: 'domcontentloaded' });
    await page.getByTestId('demo-seeker-btn').click();
    await page.getByTestId('login-submit').click();

    await expect(page.getByTestId('dashboard-heading')).toContainText('Welcome back');

    // Job Board search
    await page.getByRole('link', { name: 'Job Board' }).click();
    await page.getByTestId('job-search-input').fill('SQA');
    await page.getByTestId('job-search-btn').click();
    await expect(page.getByText('Junior SQA Automation Engineer')).toBeVisible();

    // Resume Manager upload & delete
    await page.getByRole('link', { name: 'Resumes' }).click();
    const resumeFile = path.join(__dirname, 'sample-resume.txt');
    await page.getByTestId('resume-title-input').fill('E2E Playwright Test CV');
    await page.getByTestId('resume-version-input').fill('v9.9');
    await page.getByTestId('resume-file-input').setInputFiles(resumeFile);
    await page.getByTestId('resume-upload-btn').click();
    await expect(page.getByTestId('resume-message')).toContainText('uploaded successfully');
    await expect(page.getByText('E2E Playwright Test CV')).toBeVisible();

    // Clean up uploaded resume
    const testCard = page.locator('[data-testid^="resume-card-"]', {
      hasText: 'E2E Playwright Test CV',
    });
    await testCard.getByRole('button', { name: 'Delete' }).click();
    await expect(page.getByTestId('resume-message')).toContainText('deleted');

    // Application Tracker board columns visible
    await page.getByRole('link', { name: 'My Applications' }).click();
    await expect(page.getByTestId('column-saved')).toBeVisible();
    await expect(page.getByTestId('column-applied')).toBeVisible();
    await expect(page.getByTestId('column-interview')).toBeVisible();
    await expect(page.getByTestId('column-offer')).toBeVisible();
    await expect(page.getByTestId('column-rejected')).toBeVisible();

    // Logout
    await page.getByTestId('logout-btn').click();
    await expect(page).toHaveURL(/\/login/);
  });

  test('Recruiter logs in, posts a new job, verifies it appears, and deletes it', async ({
    page,
  }) => {
    await page.goto('/login', { waitUntil: 'domcontentloaded' });
    await page.getByTestId('demo-recruiter-btn').click();
    await page.getByTestId('login-submit').click();

    await expect(page.getByRole('heading', { name: 'Recruiter Console' })).toBeVisible();

    const uniqueTitle = `Playwright Automation QA ${Date.now()}`;
    await page.getByTestId('job-title-input').fill(uniqueTitle);
    await page
      .getByTestId('job-desc-input')
      .fill('Automated E2E test posting verified by Playwright Chromium runner.');
    await page.getByTestId('create-job-btn').click();

    await expect(page.getByTestId('recruiter-message')).toContainText('posted successfully');
    await expect(page.getByRole('cell', { name: uniqueTitle })).toBeVisible();

    // Delete the created job to keep DB clean
    const row = page.locator('tr', { hasText: uniqueTitle });
    await row.locator('button').last().click();
    await expect(page.getByTestId('recruiter-message')).toContainText('deleted');
  });
});
