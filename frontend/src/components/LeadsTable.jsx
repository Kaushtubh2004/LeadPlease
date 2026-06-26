// Per-lead detail table. Each row shows who submitted, what they want, how the
// AI classified them, and where they are in the engagement funnel (Sent/Opened/
// Clicked as lit-or-dim dots) plus the submission time.

function StatusDot({ on, label }) {
  return (
    <span className="inline-flex items-center gap-1.5" title={label}>
      <span
        className={`h-2 w-2 rounded-full ${on ? 'bg-accent' : 'bg-line'}`}
        aria-hidden="true"
      />
      <span className={`text-xs ${on ? 'text-text-hi' : 'text-text-lo/60'}`}>
        {label}
      </span>
    </span>
  );
}

function priorityChip(priority) {
  const styles = {
    High: 'bg-accent/15 text-accent ring-accent/30',
    Medium: 'bg-text-lo/15 text-text-lo ring-text-lo/25',
    Low: 'bg-line text-text-lo/80 ring-line',
  };
  const cls = styles[priority] || styles.Medium;
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${cls}`}
    >
      {priority}
    </span>
  );
}

function fmt(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  }) + ', ' + d.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default function LeadsTable({ leads }) {
  if (!leads || leads.length === 0) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-10 text-center">
        <div className="font-display text-lg font-semibold text-text-hi">
          No leads yet
        </div>
        <p className="mt-1 text-sm text-text-lo">
          Submissions from the lead form will appear here, with live engagement
          as emails are opened and links are clicked.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="border-b border-line px-5 py-4 sm:px-6">
        <div className="font-display text-lg font-semibold text-text-hi">
          Leads
        </div>
        <p className="text-sm text-text-lo">
          {leads.length.toLocaleString()} total · newest first
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line text-xs uppercase tracking-wider text-text-lo">
              <th className="px-5 py-3 font-medium sm:px-6">Lead</th>
              <th className="px-5 py-3 font-medium">Requirement</th>
              <th className="px-5 py-3 font-medium">Category</th>
              <th className="px-5 py-3 font-medium">Engagement</th>
              <th className="px-5 py-3 font-medium">Submitted</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((l) => (
              <tr key={l._id} className="border-b border-line/60 last:border-0">
                <td className="px-5 py-4 align-top sm:px-6">
                  <div className="font-medium text-text-hi">{l.fullName}</div>
                  <div className="text-xs text-text-lo">{l.email}</div>
                  {l.company ? (
                    <div className="text-xs text-text-lo/70">{l.company}</div>
                  ) : null}
                </td>
                <td className="max-w-xs px-5 py-4 align-top">
                  <p className="line-clamp-2 text-text-hi/90">{l.requirement}</p>
                </td>
                <td className="px-5 py-4 align-top">
                  <div className="text-text-hi">{l.category}</div>
                  <div className="mt-1">{priorityChip(l.priority)}</div>
                </td>
                <td className="px-5 py-4 align-top">
                  <div className="flex flex-col gap-1.5">
                    <StatusDot on={l.emailSent} label="Sent" />
                    <StatusDot on={l.opened} label="Opened" />
                    <StatusDot on={l.clicked} label="Clicked" />
                  </div>
                </td>
                <td className="px-5 py-4 align-top">
                  <span className="tnum whitespace-nowrap text-text-lo">
                    {fmt(l.createdAt)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
