// A single metric tile. `suffix` is for the trailing "%" on rate cards;
// `hint` is the small line of context under the number.
export default function StatCard({ label, value, suffix = '', hint }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <div className="text-xs font-medium uppercase tracking-wider text-text-lo">
        {label}
      </div>
      <div className="mt-3 flex items-baseline gap-1">
        <span className="tnum font-display text-4xl font-semibold leading-none text-text-hi sm:text-5xl">
          {value}
        </span>
        {suffix && (
          <span className="font-display text-2xl font-medium text-text-lo">
            {suffix}
          </span>
        )}
      </div>
      {hint && <div className="mt-2 text-xs text-text-lo">{hint}</div>}
    </div>
  );
}
