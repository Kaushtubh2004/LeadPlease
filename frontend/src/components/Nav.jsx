import { NavLink } from 'react-router-dom';

const linkBase = 'rounded-lg px-3.5 py-2 text-sm font-medium transition-colors';

export default function Nav() {
  return (
    <header className="sticky top-0 z-10 border-b border-line/70 bg-ink/80 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-4">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent text-ink">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 12h4l2 6 4-14 2 8h6" />
            </svg>
          </span>
          <span className="font-display text-lg font-bold tracking-tight">LeadPulse</span>
        </div>
        <nav className="flex items-center gap-1.5">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `${linkBase} ${isActive ? 'bg-surface text-text-hi' : 'text-text-lo hover:text-text-hi'}`
            }
          >
            Lead form
          </NavLink>
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `${linkBase} ${isActive ? 'bg-surface text-text-hi' : 'text-text-lo hover:text-text-hi'}`
            }
          >
            Dashboard
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
