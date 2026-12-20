export const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];

// Status dropdown, a search box for company or role, and a colour legend.
function FilterBar({ status, search, onStatusChange, onSearchChange }) {
  return (
    <>
      <div className="filter-bar">
        <input
          type="text"
          aria-label="Search by company or role"
          placeholder="Search company or role..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
        <select aria-label="Filter by status" value={status} onChange={(e) => onStatusChange(e.target.value)}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {/* Colour legend: shows what each colour means */}
      <ul className="legend" aria-label="Colour legend">
        {STATUSES.map((s) => (
          <li key={s}>
            <span className={`legend-dot dot-${s.toLowerCase()}`} aria-hidden="true" />
            {s}
          </li>
        ))}
        <li>
          <span className="legend-dot dot-stale" aria-hidden="true" />
          No update for 7+ days
        </li>
      </ul>
    </>
  );
}

export default FilterBar;
