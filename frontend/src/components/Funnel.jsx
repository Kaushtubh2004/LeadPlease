// The signature visual: a proportional funnel from Sent -> Opened -> Clicked.
// Widths are relative to emails sent, so the narrowing shape *is* the story:
// how many of the people we emailed actually opened, then actually clicked.
function Row({ label, count, pctOfSent, barClass }) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between">
        <span className="text-sm font-medium text-text-hi">{label}</span>
        <span className="tnum text-sm text-text-lo">
          {count.toLocaleString()}
          <span className="ml-2 text-text-lo/70">{pctOfSent}%</span>
        </span>
      </div>
      <div className="h-3 w-full overflow-hidden rounded-full bg-line">
        <div
          className={`h-full rounded-full transition-[width] duration-700 ease-out ${barClass}`}
          style={{ width: `${pctOfSent}%` }}
        />
      </div>
    </div>
  );
}

export default function Funnel({ sent, opened, clicked, openRate, clickRate }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <div className="mb-1 font-display text-lg font-semibold text-text-hi">
        Engagement funnel
      </div>
      <p className="mb-5 text-sm text-text-lo">
        Share of sent emails that progressed to each stage.
      </p>
      <div className="space-y-4">
        <Row label="Sent" count={sent} pctOfSent={sent > 0 ? 100 : 0} barClass="bg-text-lo/60" />
        <Row label="Opened" count={opened} pctOfSent={openRate} barClass="bg-accent/70" />
        <Row label="Clicked" count={clicked} pctOfSent={clickRate} barClass="bg-accent" />
      </div>
    </div>
  );
}
