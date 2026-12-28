import { useEffect, useState } from 'react';
import { Download, FileText, Star, Trash2, UploadCloud } from 'lucide-react';
import { apiFetch, downloadResumeFile } from '../api/client.js';

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ResumesPage() {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [versionLabel, setVersionLabel] = useState('v1.0');
  const [skillsTags, setSkillsTags] = useState('');
  const [file, setFile] = useState(null);
  const [isDefault, setIsDefault] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [uploading, setUploading] = useState(false);

  async function loadResumes() {
    setLoading(true);
    try {
      const res = await apiFetch('/resumes');
      setResumes(res.resumes);
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadResumes();
  }, []);

  async function handleUpload(e) {
    e.preventDefault();
    if (!file) {
      setMessage({ type: 'error', text: 'Please select a file (.pdf, .doc, .docx, or .txt).' });
      return;
    }
    setUploading(true);
    setMessage({ type: '', text: '' });
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('version_label', versionLabel);
      formData.append('skills_tags', skillsTags);
      formData.append('is_default', String(isDefault));
      formData.append('file', file);
      await apiFetch('/resumes', { method: 'POST', body: formData, isFormData: true });
      setTitle('');
      setVersionLabel('v1.0');
      setSkillsTags('');
      setFile(null);
      setIsDefault(false);
      e.target.reset();
      setMessage({ type: 'success', text: 'Resume uploaded successfully!' });
      loadResumes();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setUploading(false);
    }
  }

  async function handleSetDefault(id) {
    try {
      await apiFetch(`/resumes/${id}/default`, { method: 'PATCH' });
      setMessage({ type: 'success', text: 'Default resume updated.' });
      loadResumes();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
  }

  async function handleDelete(id) {
    try {
      await apiFetch(`/resumes/${id}`, { method: 'DELETE' });
      setMessage({ type: 'success', text: 'Resume deleted.' });
      loadResumes();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Resume Manager</h1>
        <p className="mt-1 text-sm text-slate-500">
          Upload tailored resume versions (.pdf, .doc, .docx, .txt — max 5 MB) and set your default.
        </p>
      </div>

      {message.text && (
        <div
          data-testid="resume-message"
          className={`rounded-xl px-4 py-3 text-sm font-medium ${
            message.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-inset ring-emerald-200'
              : 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Upload Form */}
      <form
        onSubmit={handleUpload}
        className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <div className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900">
          <UploadCloud className="h-5 w-5 text-indigo-600" />
          Upload New Resume Version
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <input
            data-testid="resume-title-input"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title (e.g. SQA Engineer CV)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
          <input
            data-testid="resume-version-input"
            value={versionLabel}
            onChange={(e) => setVersionLabel(e.target.value)}
            placeholder="Version (e.g. v2.0)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
          <input
            value={skillsTags}
            onChange={(e) => setSkillsTags(e.target.value)}
            placeholder="Tags (Playwright, SQL, React)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
          <input
            data-testid="resume-file-input"
            type="file"
            accept=".pdf,.doc,.docx,.txt"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="rounded-lg border border-slate-300 bg-slate-50 px-2 py-1.5 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-indigo-600 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-white"
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="rounded border-slate-300 text-indigo-600"
            />
            Set as default resume for new applications
          </label>
          <button
            data-testid="resume-upload-btn"
            type="submit"
            disabled={uploading}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {uploading ? 'Uploading...' : 'Upload Resume'}
          </button>
        </div>
      </form>

      {/* Resume List */}
      {loading ? (
        <div className="py-8 text-center text-sm text-slate-500">Loading resumes...</div>
      ) : resumes.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No resumes uploaded yet. Upload your first resume above!
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {resumes.map((r) => (
            <div
              key={r.id}
              data-testid={`resume-card-${r.id}`}
              className={`rounded-xl border bg-white p-5 shadow-xs ${
                r.is_default ? 'border-indigo-300 ring-1 ring-indigo-100' : 'border-slate-200'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">{r.title}</h3>
                      <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-600">
                        {r.version_label}
                      </span>
                      {r.is_default === 1 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                          <Star className="h-3 w-3" fill="currentColor" />
                          Default
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {r.original_name} • {formatBytes(r.file_size)}
                    </p>
                  </div>
                </div>
              </div>

              {r.skills_tags && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {r.skills_tags.split(',').map((tag) => (
                    <span
                      key={tag.trim()}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                    >
                      {tag.trim()}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                {r.is_default !== 1 && (
                  <button
                    onClick={() => handleSetDefault(r.id)}
                    className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                  >
                    Set Default
                  </button>
                )}
                <button
                  onClick={() => downloadResumeFile(r.id, r.original_name)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </button>
                <button
                  data-testid={`delete-resume-${r.id}`}
                  onClick={() => handleDelete(r.id)}
                  className="ml-auto inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
