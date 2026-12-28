import { useEffect, useState } from 'react';
import { Bookmark, Briefcase, CheckCircle2, MapPin, Search, X } from 'lucide-react';
import { apiFetch } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';

export function JobsPage() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ q: '', location: '', job_type: '', category: '' });
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  // Apply modal state
  const [selectedJob, setSelectedJob] = useState(null);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [applying, setApplying] = useState(false);

  async function loadJobs(currentFilters = filters) {
    setLoading(true);
    const params = new URLSearchParams();
    Object.entries(currentFilters).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    try {
      const res = await apiFetch(`/jobs?${params.toString()}`);
      setJobs(res.jobs);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadJobs();
    if (user?.role === 'seeker') {
      apiFetch('/resumes')
        .then((res) => {
          setResumes(res.resumes);
          const def = res.resumes.find((r) => r.is_default === 1) || res.resumes[0];
          if (def) setSelectedResumeId(String(def.id));
        })
        .catch(() => {});
    }
  }, [user?.role]);

  function handleSearch(e) {
    e.preventDefault();
    loadJobs(filters);
  }

  function resetFilters() {
    const empty = { q: '', location: '', job_type: '', category: '' };
    setFilters(empty);
    loadJobs(empty);
  }

  async function toggleSave(jobId) {
    try {
      const res = await apiFetch(`/jobs/${jobId}/save`, { method: 'POST' });
      setJobs((prev) => prev.map((j) => (j.id === jobId ? { ...j, is_saved: res.saved } : j)));
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  }

  async function handleApply(e) {
    e.preventDefault();
    if (!selectedJob) return;
    setApplying(true);
    setFeedback({ type: '', text: '' });
    try {
      await apiFetch('/applications', {
        method: 'POST',
        body: {
          job_id: selectedJob.id,
          resume_id: selectedResumeId ? Number(selectedResumeId) : null,
          cover_note: coverNote,
        },
      });
      setFeedback({ type: 'success', text: `Applied successfully to ${selectedJob.title}!` });
      setJobs((prev) =>
        prev.map((j) => (j.id === selectedJob.id ? { ...j, application_status: 'applied' } : j)),
      );
      setSelectedJob(null);
      setCoverNote('');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setApplying(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Job Board</h1>
        <p className="mt-1 text-sm text-slate-500">
          Search, filter, bookmark, and apply using your saved resumes.
        </p>
      </div>

      {feedback.text && (
        <div
          data-testid="jobs-feedback"
          className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-inset ring-emerald-200'
              : 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200'
          }`}
        >
          <span>{feedback.text}</span>
          <button onClick={() => setFeedback({ type: '', text: '' })}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Search & Filters */}
      <form
        onSubmit={handleSearch}
        className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs md:grid-cols-5"
      >
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            data-testid="job-search-input"
            value={filters.q}
            onChange={(e) => setFilters({ ...filters, q: e.target.value })}
            placeholder="Search title, company, or skill..."
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-indigo-500"
          />
        </div>
        <input
          value={filters.location}
          onChange={(e) => setFilters({ ...filters, location: e.target.value })}
          placeholder="Location (e.g. Karachi)"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
        />
        <select
          data-testid="job-type-filter"
          value={filters.job_type}
          onChange={(e) => setFilters({ ...filters, job_type: e.target.value })}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
        >
          <option value="">All Job Types</option>
          <option value="Full-time">Full-time</option>
          <option value="Part-time">Part-time</option>
          <option value="Internship">Internship</option>
          <option value="Remote">Remote</option>
          <option value="Contract">Contract</option>
        </select>
        <div className="flex gap-2">
          <button
            data-testid="job-search-btn"
            type="submit"
            className="flex-1 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Search
          </button>
          <button
            type="button"
            onClick={resetFilters}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            Reset
          </button>
        </div>
      </form>

      {/* Job Cards */}
      {loading ? (
        <div className="py-10 text-center text-sm text-slate-500">Loading jobs...</div>
      ) : jobs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No jobs match your filters.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {jobs.map((job) => (
            <div
              key={job.id}
              data-testid={`job-card-${job.id}`}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-200"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{job.title}</h3>
                    <p className="text-sm font-medium text-indigo-600">{job.company}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={job.status} />
                    {user?.role === 'seeker' && (
                      <button
                        data-testid={`save-job-${job.id}`}
                        onClick={() => toggleSave(job.id)}
                        title={job.is_saved ? 'Remove bookmark' : 'Save job'}
                        className={`rounded-lg border p-1.5 transition ${
                          job.is_saved
                            ? 'border-indigo-200 bg-indigo-50 text-indigo-600'
                            : 'border-slate-200 text-slate-400 hover:text-indigo-600'
                        }`}
                      >
                        <Bookmark className="h-4 w-4" fill={job.is_saved ? 'currentColor' : 'none'} />
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {job.location}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1">
                    <Briefcase className="h-3.5 w-3.5" />
                    {job.job_type}
                  </span>
                  <span className="rounded-md bg-slate-100 px-2 py-1">{job.category}</span>
                  <span className="rounded-md bg-emerald-50 px-2 py-1 font-medium text-emerald-700">
                    {job.salary_range}
                  </span>
                </div>

                <p className="mt-3 line-clamp-2 text-sm text-slate-600">{job.description}</p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-xs text-slate-500">
                  {job.applicant_count || 0} applicant(s)
                </span>

                {user?.role === 'seeker' && (
                  job.application_status ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" />
                      Tracked: {job.application_status}
                    </span>
                  ) : job.status === 'open' ? (
                    <button
                      data-testid={`apply-btn-${job.id}`}
                      onClick={() => setSelectedJob(job)}
                      className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700"
                    >
                      Apply Now
                    </button>
                  ) : (
                    <span className="text-xs font-medium text-slate-400">Closed</span>
                  )
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Apply Modal */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Apply for {selectedJob.title}</h2>
                <p className="text-sm text-slate-500">{selectedJob.company} • {selectedJob.location}</p>
              </div>
              <button onClick={() => setSelectedJob(null)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleApply} className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Select Resume</label>
                <select
                  value={selectedResumeId}
                  onChange={(e) => setSelectedResumeId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                >
                  {resumes.length === 0 && <option value="">No resume uploaded (optional)</option>}
                  {resumes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title} ({r.version_label}){r.is_default ? ' — Default' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Cover Note</label>
                <textarea
                  data-testid="apply-cover-note"
                  rows={4}
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  placeholder="Write a short note highlighting why you are a great fit..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedJob(null)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  data-testid="apply-submit-btn"
                  type="submit"
                  disabled={applying}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {applying ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
