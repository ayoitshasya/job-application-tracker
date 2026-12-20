import { isStale } from '../utils/isStale.js';

// One application card. The status decides its colours (see App.css).
// A "stale" class is added for Applied/Interview entries with no update for 7+ days.
function ApplicationRow({ application, onEdit, onDelete }) {
  const stale = isStale(application);
  const statusClass = application.status.toLowerCase();

  return (
    <li className={`application status-${statusClass}${stale ? ' stale' : ''}`}>
      <div className="application-main">
        <strong className="application-title">
          {application.company} <span className="application-role">- {application.role}</span>
        </strong>
        <span className={`badge badge-${statusClass}`}>{application.status}</span>
        {stale && <span className="stale-label">🕒 No update for 7+ days</span>}
      </div>
      <div className="application-meta">
        Applied: {new Date(application.dateApplied).toLocaleDateString()} | Last updated:{' '}
        {new Date(application.lastUpdated).toLocaleDateString()}
        {application.jobLink && (
          <>
            {' '}
            |{' '}
            <a href={application.jobLink} target="_blank" rel="noreferrer">
              Job link
            </a>
          </>
        )}
      </div>
      {application.notes && <p className="application-notes">{application.notes}</p>}
      <div>
        <button className="btn-secondary" onClick={() => onEdit(application)}>
          Edit
        </button>
        <button className="btn-secondary" onClick={() => onDelete(application)}>
          Delete
        </button>
      </div>
    </li>
  );
}

export default ApplicationRow;
