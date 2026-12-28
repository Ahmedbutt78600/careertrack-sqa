import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  FileText,
  TrendingUp,
} from 'lucide-react';
import { apiFetch } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';

const STAGES = [
  { key: 'saved', label: 'Saved', color: 'bg-slate-400' },
  { key: 'applied', label: 'Applied', color: 'bg-indigo-500' },
  { key: 'interview', label: 'Interview', color: 'bg-amber-500' },
  { key: 'offer', label: 'Offer', color: 'bg-emerald-500' },
  { key: 'rejected', label: 'Rejected', color: 'bg-rose-500' },
];

export function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/dashboard/summary')
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  if (error) {
    return <div className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">{error}</div>;
  }
  if (!data) {
    return <div className="py-12 text-center text-sm text-slate-500">Loading dashboard...</div>;
  }

  const maxStage = Math.max(1, ...Object.values(data.statusCounts || {}));

  const cards =
    data.role === 'seeker'
      ? [
          { label: 'Total Applications', value: data.stats.totalApplications, icon: Briefcase, color: 'text-indigo-600 bg-indigo-50' },
          { label: 'Active Interviews', value: data.stats.activeInterviews, icon: CalendarClock, color: 'text-amber-600 bg-amber-50' },
          { label: 'Offers Received', value: data.stats.offers, icon: CheckCircle2, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Saved Jobs', value: data.stats.savedJobs, icon: Bookmark, color: 'text-sky-600 bg-sky-50' },
          { label: 'My Resumes', value: data.stats.resumes, icon: FileText, color: 'text-violet-600 bg-violet-50' },
        ]
      : [
          { label: 'Posted Jobs', value: data.stats.postedJobs, icon: Briefcase, color: 'text-indigo-600 bg-indigo-50' },
          { label: 'Open Positions', value: data.stats.openJobs, icon: TrendingUp, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Total Applicants', value: data.stats.totalApplicants, icon: FileText, color: 'text-sky-600 bg-sky-50' },
          { label: 'Interviews', value: data.stats.activeInterviews, icon: CalendarClock, color: 'text-amber-600 bg-amber-50' },
          { label: 'Offers Made', value: data.stats.offers, icon: CheckCircle2, color: 'text-violet-600 bg-violet-50' },
        ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 data-testid="dashboard-heading" className="text-2xl font-bold tracking-tight text-slate-900">
            Welcome back, {user?.full_name?.split(' ')[0]}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {data.role === 'seeker'
              ? 'Here is a live snapshot of your job search and resumes.'
              : 'Monitor your open roles and candidate hiring pipeline.'}
          </p>
        </div>

        <Link
          to={data.role === 'seeker' ? '/jobs' : '/recruiter'}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          {data.role === 'seeker' ? 'Explore Jobs' : 'Manage Jobs'}
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</span>
              <div className={`rounded-lg p-2 ${color}`}>
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 text-3xl font-extrabold text-slate-900">{value}</div>
          </div>
        ))}
      </div>

      {/* Charts + Activity */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Pipeline Distribution */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2">
          <h2 className="text-base font-bold text-slate-900">Application Stage Breakdown</h2>
          <p className="mt-0.5 text-xs text-slate-500">Distribution across all 5 tracking stages</p>
          <div className="mt-6 space-y-4">
            {STAGES.map((stage) => {
              const count = data.statusCounts[stage.key] || 0;
              const pct = Math.round((count / maxStage) * 100);
              return (
                <div key={stage.key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-700">{stage.label}</span>
                    <span className="font-semibold text-slate-900">{count}</span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${stage.color}`}
                      style={{ width: `${Math.max(count > 0 ? 6 : 0, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Upcoming Interviews */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-base font-bold text-slate-900">
            {data.role === 'seeker' ? 'Upcoming Interviews' : 'Pipeline Snapshot'}
          </h2>
          {data.role === 'seeker' ? (
            data.upcomingInterviews.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">No interviews scheduled yet.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {data.upcomingInterviews.map((item) => (
                  <li key={item.id} className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                    <div className="text-sm font-semibold text-slate-900">{item.job_title}</div>
                    <div className="text-xs text-slate-500">{item.company}</div>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700">
                        <CalendarClock className="h-3.5 w-3.5" />
                        {item.interview_date}
                      </span>
                      <StatusBadge status={item.status} />
                    </div>
                  </li>
                ))}
              </ul>
            )
          ) : (
            <div className="mt-4 space-y-3 text-sm text-slate-600">
              <div className="flex justify-between rounded-lg bg-slate-50 p-3">
                <span>Active Open Roles</span>
                <strong className="text-slate-900">{data.stats.openJobs}</strong>
              </div>
              <div className="flex justify-between rounded-lg bg-slate-50 p-3">
                <span>Candidates in Interview</span>
                <strong className="text-slate-900">{data.stats.activeInterviews}</strong>
              </div>
              <div className="flex justify-between rounded-lg bg-slate-50 p-3">
                <span>Offers Extended</span>
                <strong className="text-slate-900">{data.stats.offers}</strong>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Recent Activity</h2>
          <Link
            to={data.role === 'seeker' ? '/applications' : '/recruiter'}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
          >
            View all →
          </Link>
        </div>
        {data.recentActivity.length === 0 ? (
          <p className="text-sm text-slate-500">No recent activity yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {data.recentActivity.map((item) => (
              <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    {item.job_title}
                    {item.applicant_name && (
                      <span className="font-normal text-slate-500"> — {item.applicant_name}</span>
                    )}
                  </div>
                  <div className="text-xs text-slate-500">{item.company}</div>
                </div>
                <StatusBadge status={item.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
