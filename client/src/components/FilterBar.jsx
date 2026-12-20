export const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];

// Status dropdown and a search box for company or role.
function FilterBar({ status, search, onStatusChange, onSearchChange }) {
  return (
    <div className="filter-bar">
      <input
        type="text"
        placeholder="Search company or role..."
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
      />
      <select value={status} onChange={(e) => onStatusChange(e.target.value)}>
        <option value="">All statuses</option>
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
    </div>
  );
}

export default FilterBar;
