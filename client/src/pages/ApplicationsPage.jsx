import { useEffect, useState } from 'react';
import { CalendarClock, KanbanSquare, List, Trash2, X } from 'lucide-react';
import { apiFetch } from '../api/client.js';
import { StatusBadge } from '../components/StatusBadge.jsx';

const COLUMNS = [
  { key: 'saved', title: 'Saved', accent: 'border-t-slate-400' },
  { key: 'applied', title: 'Applied', accent: 'border-t-indigo-500' },
  { key: 'interview', title: 'Interview', accent: 'border-t-amber-500' },
  { key: 'offer', title: 'Offer', accent: 'border-t-emerald-500' },
  { key: 'rejected', title: 'Rejected', accent: 'border-t-rose-500' },
];

export function ApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('board');
  const [editing, setEditing] = useState(null);
  const [feedback, setFeedback] = useState('');

  async function loadApps() {
    setLoading(true);
    try {
      const res = await apiFetch('/applications');
      setApplications(res.applications);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadApps();
  }, []);

  async function updateStage(id, status) {
    try {
      await apiFetch(`/applications/${id}`, { method: 'PATCH', body: { status } });
      setApplications((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
      setFeedback(`Moved application to "${status}".`);
    } catch (err) {
      setFeedback(err.message);
    }
  }

  async function saveDetails(e) {
    e.preventDefault();
    if (!editing) return;
    try {
      await apiFetch(`/applications/${editing.id}`, {
        method: 'PATCH',
        body: {
          status: editing.status,
          interview_date: editing.interview_date,
          notes: editing.notes,
        },
      });
      setEditing(null);
      setFeedback('Application notes saved.');
      loadApps();
    } catch (err) {
      setFeedback(err.message);
    }
  }

  async function withdraw(id) {
    try {
      await apiFetch(`/applications/${id}`, { method: 'DELETE' });
      setApplications((prev) => prev.filter((a) => a.id !== id));
      setFeedback('Application removed.');
    } catch (err) {
      setFeedback(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Application Tracker</h1>
          <p className="mt-1 text-sm text-slate-500">
            Track every application across 5 stages, manage interview dates, and keep private notes.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
          <button
            onClick={() => setViewMode('board')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold ${
              viewMode === 'board' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <KanbanSquare className="h-3.5 w-3.5" />
            Board
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold ${
              viewMode === 'list' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            List
          </button>
        </div>
      </div>

      {feedback && (
        <div
          data-testid="tracker-feedback"
          className="flex items-center justify-between rounded-xl bg-indigo-50 px-4 py-2.5 text-sm font-medium text-indigo-800 ring-1 ring-inset ring-indigo-200"
        >
          <span>{feedback}</span>
          <button onClick={() => setFeedback('')}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {loading ? (
        <div className="py-10 text-center text-sm text-slate-500">Loading applications...</div>
      ) : viewMode === 'board' ? (
        <div className="grid grid-cols-1 gap-3 pb-2 sm:grid-cols-2 lg:grid-cols-5">
          {COLUMNS.map((col) => {
            const colItems = applications.filter((a) => a.status === col.key);
            return (
              <div
                key={col.key}
                data-testid={`column-${col.key}`}
                className={`flex min-w-0 flex-col rounded-xl border border-slate-200 border-t-4 bg-slate-100/70 p-2.5 ${col.accent}`}
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <span className="text-xs font-bold uppercase tracking-wide text-slate-700">
                    {col.title}
                  </span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-700 shadow-xs">
                    {colItems.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {colItems.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-slate-300 p-4 text-center text-xs text-slate-400">
                      No items
                    </div>
                  ) : (
                    colItems.map((app) => (
                      <div
                        key={app.id}
                        data-testid={`app-card-${app.id}`}
                        className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-xs"
                      >
                        <div className="text-sm font-bold text-slate-900">{app.job_title}</div>
                        <div className="text-xs font-medium text-indigo-600">{app.company}</div>
                        {app.resume_title && (
                          <div className="mt-1.5 text-[11px] text-slate-500">
                            CV: {app.resume_title} ({app.resume_version})
                          </div>
                        )}
                        {app.interview_date && (
                          <div className="mt-2 inline-flex items-center gap-1 rounded bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                            <CalendarClock className="h-3 w-3" />
                            {app.interview_date}
                          </div>
                        )}

                        <div className="mt-3 space-y-2 border-t border-slate-100 pt-2.5">
                          <select
                            data-testid={`status-select-${app.id}`}
                            value={app.status}
                            onChange={(e) => updateStage(app.id, e.target.value)}
                            className="w-full rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700 outline-none focus:border-indigo-500"
                          >
                            {COLUMNS.map((c) => (
                              <option key={c.key} value={c.key}>
                                Move to: {c.title}
                              </option>
                            ))}
                          </select>
                          <div className="flex items-center justify-between">
                            <button
                              onClick={() => setEditing({ ...app })}
                              className="text-xs font-semibold text-indigo-600 hover:underline"
                            >
                              Notes / Date
                            </button>
                            <button
                              onClick={() => withdraw(app.id)}
                              title="Remove application"
                              className="text-slate-400 hover:text-rose-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Company</th>
                <th className="px-4 py-3">Resume</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Interview Date</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {applications.map((app) => (
                <tr key={app.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-slate-900">{app.job_title}</td>
                  <td className="px-4 py-3 text-slate-600">{app.company}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {app.resume_title || '—'}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={app.status} />
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {app.interview_date || '—'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => setEditing({ ...app })}
                      className="mr-3 text-xs font-semibold text-indigo-600 hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => withdraw(app.id)}
                      className="text-xs font-semibold text-rose-600 hover:underline"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit Notes Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">{editing.job_title}</h2>
                <p className="text-sm text-slate-500">{editing.company}</p>
              </div>
              <button onClick={() => setEditing(null)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={saveDetails} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Stage</label>
                <select
                  value={editing.status}
                  onChange={(e) => setEditing({ ...editing, status: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {COLUMNS.map((c) => (
                    <option key={c.key} value={c.key}>{c.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Interview Date</label>
                <input
                  type="date"
                  value={editing.interview_date || ''}
                  onChange={(e) => setEditing({ ...editing, interview_date: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Private Notes</label>
                <textarea
                  rows={4}
                  value={editing.notes || ''}
                  onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  placeholder="Interview prep points, recruiter feedback, follow-ups..."
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
