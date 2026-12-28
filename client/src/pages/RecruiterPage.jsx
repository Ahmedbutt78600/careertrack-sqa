import { useEffect, useState } from 'react';
import { Download, Plus, Trash2, Users } from 'lucide-react';
import { apiFetch, downloadResumeFile } from '../api/client.js';
import { StatusBadge } from '../components/StatusBadge.jsx';

const EMPTY_JOB = {
  title: '',
  company: 'TechNova Systems',
  location: 'Karachi',
  job_type: 'Full-time',
  category: 'Quality Assurance',
  salary_range: 'PKR 100,000 - 150,000',
  description: '',
  requirements: '',
};

export function RecruiterPage() {
  const [jobs, setJobs] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [form, setForm] = useState(EMPTY_JOB);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  async function loadAll() {
    try {
      const [jobsRes, appsRes] = await Promise.all([
        apiFetch('/jobs?mine=true'),
        apiFetch('/applications'),
      ]);
      setJobs(jobsRes.jobs);
      setApplicants(appsRes.applications);
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleCreateJob(e) {
    e.preventDefault();
    setSubmitting(true);
    setMessage({ type: '', text: '' });
    try {
      await apiFetch('/jobs', { method: 'POST', body: form });
      setForm(EMPTY_JOB);
      setMessage({ type: 'success', text: 'New job posted successfully!' });
      loadAll();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleJobStatus(job) {
    const next = job.status === 'open' ? 'closed' : 'open';
    try {
      await apiFetch(`/jobs/${job.id}`, { method: 'PUT', body: { status: next } });
      setMessage({ type: 'success', text: `Job marked as ${next}.` });
      loadAll();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
  }

  async function deleteJob(id) {
    try {
      await apiFetch(`/jobs/${id}`, { method: 'DELETE' });
      setMessage({ type: 'success', text: 'Job deleted.' });
      loadAll();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
  }

  async function updateApplicantStage(appId, status) {
    try {
      await apiFetch(`/applications/${appId}`, { method: 'PATCH', body: { status } });
      setApplicants((prev) => prev.map((a) => (a.id === appId ? { ...a, status } : a)));
      setMessage({ type: 'success', text: `Candidate moved to "${status}".` });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Recruiter Console
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Post job openings, toggle availability, and move applicants through hiring stages.
        </p>
      </div>

      {message.text && (
        <div
          data-testid="recruiter-message"
          className={`rounded-xl px-4 py-3 text-sm font-medium ${
            message.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-inset ring-emerald-200'
              : 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Post Job Form */}
      <form
        onSubmit={handleCreateJob}
        className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <div className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900">
          <Plus className="h-5 w-5 text-indigo-600" />
          Post New Job Listing
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <input
            data-testid="job-title-input"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Job Title (e.g. SDET Engineer)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
          <input
            required
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
            placeholder="Company"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
          <input
            required
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            placeholder="Location"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
          <select
            value={form.job_type}
            onChange={(e) => setForm({ ...form, job_type: e.target.value })}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
          >
            <option value="Full-time">Full-time</option>
            <option value="Part-time">Part-time</option>
            <option value="Internship">Internship</option>
            <option value="Remote">Remote</option>
            <option value="Contract">Contract</option>
          </select>
          <input
            required
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            placeholder="Category"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
          <input
            value={form.salary_range}
            onChange={(e) => setForm({ ...form, salary_range: e.target.value })}
            placeholder="Salary Range"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        <textarea
          data-testid="job-desc-input"
          required
          minLength={10}
          rows={3}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Describe role responsibilities and impact..."
          className="mt-4 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
        />

        <div className="mt-4 flex justify-end">
          <button
            data-testid="create-job-btn"
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {submitting ? 'Posting...' : 'Publish Job'}
          </button>
        </div>
      </form>

      {/* Posted Jobs Table */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="mb-4 text-base font-bold text-slate-900">Your Posted Jobs ({jobs.length})</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-3 py-2.5">Title</th>
                <th className="px-3 py-2.5">Location</th>
                <th className="px-3 py-2.5">Type</th>
                <th className="px-3 py-2.5">Applicants</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {jobs.map((job) => (
                <tr key={job.id}>
                  <td className="px-3 py-3 font-semibold text-slate-900">{job.title}</td>
                  <td className="px-3 py-3 text-slate-600">{job.location}</td>
                  <td className="px-3 py-3 text-slate-600">{job.job_type}</td>
                  <td className="px-3 py-3 text-slate-700">{job.applicant_count || 0}</td>
                  <td className="px-3 py-3">
                    <StatusBadge status={job.status} />
                  </td>
                  <td className="px-3 py-3 text-right">
                    <button
                      onClick={() => toggleJobStatus(job)}
                      className="mr-3 text-xs font-semibold text-indigo-600 hover:underline"
                    >
                      {job.status === 'open' ? 'Close' : 'Reopen'}
                    </button>
                    <button
                      onClick={() => deleteJob(job.id)}
                      className="inline-flex items-center text-rose-600 hover:text-rose-800"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Applicants Pipeline */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900">
          <Users className="h-5 w-5 text-indigo-600" />
          Applicant Pipeline ({applicants.length})
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-3 py-2.5">Candidate</th>
                <th className="px-3 py-2.5">Job Role</th>
                <th className="px-3 py-2.5">Resume</th>
                <th className="px-3 py-2.5">Stage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {applicants.map((a) => (
                <tr key={a.id}>
                  <td className="px-3 py-3">
                    <div className="font-semibold text-slate-900">{a.applicant_name}</div>
                    <div className="text-xs text-slate-500">{a.applicant_email}</div>
                  </td>
                  <td className="px-3 py-3 text-slate-700">{a.job_title}</td>
                  <td className="px-3 py-3">
                    {a.resume_id ? (
                      <button
                        onClick={() => downloadResumeFile(a.resume_id, a.resume_name || 'resume.txt')}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
                      >
                        <Download className="h-3.5 w-3.5" />
                        {a.resume_title || 'Download'}
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400">None</span>
                    )}
                  </td>
                  <td className="px-3 py-3">
                    <select
                      value={a.status}
                      onChange={(e) => updateApplicantStage(a.id, e.target.value)}
                      className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700"
                    >
                      <option value="saved">Saved</option>
                      <option value="applied">Applied</option>
                      <option value="interview">Interview</option>
                      <option value="offer">Offer</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
