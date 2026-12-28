const STYLES = {
  saved: 'bg-slate-100 text-slate-700 ring-slate-200',
  applied: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  interview: 'bg-amber-50 text-amber-800 ring-amber-200',
  offer: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  rejected: 'bg-rose-50 text-rose-700 ring-rose-200',
  open: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  closed: 'bg-slate-100 text-slate-600 ring-slate-200',
};

const LABELS = {
  saved: 'Saved',
  applied: 'Applied',
  interview: 'Interview',
  offer: 'Offer',
  rejected: 'Rejected',
  open: 'Open',
  closed: 'Closed',
};

export function StatusBadge({ status }) {
  const key = String(status || '').toLowerCase();
  const cls = STYLES[key] || 'bg-slate-100 text-slate-700 ring-slate-200';
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${cls}`}>
      {LABELS[key] || status}
    </span>
  );
}
