import { useEffect, useState, useCallback } from 'react';
import { fetchAnalytics, fetchLeads } from '../lib/api';
import StatCard from './StatCard';
import Funnel from './Funnel';
import LeadsTable from './LeadsTable';

const ZERO = {
  totalLeads: 0,
  emailsSent: 0,
  emailsOpened: 0,
  linksClicked: 0,
  openRate: 0,
  clickRate: 0,
};

export default function Dashboard() {
  const [stats, setStats] = useState(ZERO);
  const [leads, setLeads] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      const [a, l] = await Promise.all([fetchAnalytics(), fetchLeads()]);
      setStats({ ...ZERO, ...a });
      setLeads(Array.isArray(l) ? l : []);
      setStatus('ready');
    } catch (err) {
      console.error('Failed to load dashboard:', err);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (status === 'error') {
    return (
      <div className="mx-auto mt-10 max-w-lg rounded-2xl border border-line bg-surface p-8 text-center">
        <div className="font-display text-lg font-semibold text-text-hi">
          Couldn’t reach the server
        </div>
        <p className="mt-2 text-sm text-text-lo">
          Make sure the backend is running and that{' '}
          <code className="rounded bg-ink px-1.5 py-0.5 text-text-hi">VITE_API_URL</code>{' '}
          points to it. Then try again.
        </p>
        <button
          onClick={load}
          className="mt-5 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-accent-deep"
        >
          Retry
        </button>
      </div>
    );
  }

  const loading = status === 'loading';

  return (
    <div className={loading ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-text-hi sm:text-3xl">
            Analytics
          </h1>
          <p className="mt-1 text-sm text-text-lo">
            Leads captured and how they’re engaging with outreach.
          </p>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="shrink-0 rounded-xl border border-line bg-surface px-4 py-2 text-sm font-medium text-text-hi transition-colors hover:border-accent/50 disabled:opacity-50"
        >
          {loading ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        <StatCard label="Total leads" value={stats.totalLeads.toLocaleString()} />
        <StatCard label="Emails sent" value={stats.emailsSent.toLocaleString()} />
        <StatCard label="Emails opened" value={stats.emailsOpened.toLocaleString()} />
        <StatCard
          label="Open rate"
          value={stats.openRate}
          suffix="%"
          hint="Opened ÷ sent"
        />
        <StatCard label="Links clicked" value={stats.linksClicked.toLocaleString()} />
        <StatCard
          label="Click rate"
          value={stats.clickRate}
          suffix="%"
          hint="Clicked ÷ sent"
        />
      </div>

      <div className="mt-4 sm:mt-6">
        <Funnel
          sent={stats.emailsSent}
          opened={stats.emailsOpened}
          clicked={stats.linksClicked}
          openRate={stats.openRate}
          clickRate={stats.clickRate}
        />
      </div>

      <div className="mt-4 sm:mt-6">
        <LeadsTable leads={leads} />
      </div>
    </div>
  );
}
