import { demoRequest, getDemoResumeContent } from './demoStore.js';

const TOKEN_KEY = 'careertrack_token';

// When deployed on Vercel (non-localhost) without VITE_API_URL set,
// automatically fall back to our browser-persisted Demo Mode so the live link always works.
const ENV_API = import.meta.env.VITE_API_URL;
const IS_LOCAL =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

export const USE_DEMO_MODE = !ENV_API && !IS_LOCAL;
const API_BASE = ENV_API ? `${ENV_API.replace(/\/$/, '')}/api` : '/api';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export async function apiFetch(path, { method = 'GET', body, isFormData = false } = {}) {
  const token = getToken();

  if (USE_DEMO_MODE) {
    return demoRequest(path, { method, body, token });
  }

  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (!isFormData && body !== undefined) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export async function downloadResumeFile(resumeId, fallbackName = 'resume.txt') {
  if (USE_DEMO_MODE) {
    const r = getDemoResumeContent(resumeId);
    const blob = new Blob([r?.content || 'CareerTrack Demo Resume'], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = r?.original_name || fallbackName;
    a.click();
    URL.revokeObjectURL(url);
    return;
  }

  const token = getToken();
  const res = await fetch(`${API_BASE}/resumes/${resumeId}/download`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Could not download resume.');
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fallbackName;
  a.click();
  URL.revokeObjectURL(url);
}
