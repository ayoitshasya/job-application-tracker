import { isStale } from '../utils/isStale.js';

// One application, laid out like a table row:
// company and role | date applied | status badge | actions.
// A second, smaller line holds the extra details.
function ApplicationRow({ application, onEdit, onDelete }) {
  const stale = isStale(application);
  const statusClass = application.status.toLowerCase();

  return (
    <li className={`application status-${statusClass}${stale ? ' stale' : ''}`}>
      <div className="row-main">
        <strong className="row-title">
          {application.company} <span className="row-role">- {application.role}</span>
        </strong>
        <span className="row-date">{new Date(application.dateApplied).toLocaleDateString()}</span>
        <span className={`badge badge-${statusClass}`}>{application.status}</span>
        <div className="row-actions">
          <button className="btn-secondary" onClick={() => onEdit(application)}>
            Edit
          </button>
          <button className="btn-secondary" onClick={() => onDelete(application)}>
            Delete
          </button>
        </div>
      </div>

      <div className="row-details">
        {stale && <span className="stale-label">🕒 No update for 7+ days</span>}
        <span>Updated {new Date(application.lastUpdated).toLocaleDateString()}</span>
        {application.jobLink && (
          <a href={application.jobLink} target="_blank" rel="noreferrer">
            Job link
          </a>
        )}
        {application.notes && <span className="row-notes">{application.notes}</span>}
      </div>
    </li>
  );
}

export default ApplicationRow;
