import { isStale } from '../utils/isStale.js';

// One application. Gets a "stale" class when it has had no update for 7+ days.
function ApplicationRow({ application, onEdit, onDelete }) {
  const stale = isStale(application);

  return (
    <li className={stale ? 'application stale' : 'application'}>
      <div className="application-main">
        <strong>{application.company}</strong> - {application.role}
        <span className={`badge ${application.status.toLowerCase()}`}>{application.status}</span>
        {stale && <span className="stale-label">No update for 7+ days</span>}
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
        <button onClick={() => onEdit(application)}>Edit</button>
        <button onClick={() => onDelete(application)}>Delete</button>
      </div>
    </li>
  );
}

export default ApplicationRow;
