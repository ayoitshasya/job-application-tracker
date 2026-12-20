import { STATUSES } from './FilterBar.jsx';
import { isStale } from '../utils/isStale.js';

// Slim top bar: logo and name on the left, count chips on the right.
// The counts are worked out from the applications currently loaded.
function TopBar({ applications }) {
  const countFor = (status) => applications.filter((a) => a.status === status).length;
  const followUps = applications.filter(isStale).length;

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand">
          {/* Simple logo mark: a briefcase outline */}
          <svg className="logo" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <rect x="3" y="7" width="18" height="13" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M3 13h18" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
          <h1 className="brand-name">Job Tracker</h1>
        </div>

        <ul className="chips" aria-label="Application counts">
          <li className="chip">
            Total <strong>{applications.length}</strong>
          </li>
          {STATUSES.map((s) => (
            <li key={s} className={`chip chip-${s.toLowerCase()}`}>
              {s} <strong>{countFor(s)}</strong>
            </li>
          ))}
          <li className="chip chip-stale">
            Needs follow-up <strong>{followUps}</strong>
          </li>
        </ul>
      </div>
    </header>
  );
}

export default TopBar;
