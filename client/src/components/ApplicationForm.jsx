import { useState } from 'react';
import { STATUSES } from './FilterBar.jsx';

// Today's date as YYYY-MM-DD in the user's local time (the format a date input needs).
const today = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

// Form used for both adding and editing. Pass `application` to edit one.
function ApplicationForm({ application, onSave, onCancel }) {
  const [form, setForm] = useState({
    company: application?.company || '',
    role: application?.role || '',
    status: application?.status || 'Applied',
    dateApplied: application?.dateApplied ? application.dateApplied.slice(0, 10) : today(),
    jobLink: application?.jobLink || '',
    notes: application?.notes || '',
  });

  // Update one field at a time.
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <form className="application-form" onSubmit={submit}>
      <h2>{application ? 'Edit application' : 'Add application'}</h2>

      <div className="field full">
        <label htmlFor="company">Company</label>
        <input id="company" name="company" placeholder="Frigga Cloud Labs" value={form.company} onChange={change} required />
      </div>
      <div className="field full">
        <label htmlFor="role">Role</label>
        <input id="role" name="role" placeholder="Software Developer" value={form.role} onChange={change} required />
      </div>
      <div className="field">
        <label htmlFor="status">Status</label>
        <select id="status" name="status" value={form.status} onChange={change}>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="dateApplied">Date applied</label>
        <input id="dateApplied" name="dateApplied" type="date" value={form.dateApplied} onChange={change} />
      </div>
      <div className="field full">
        <label htmlFor="jobLink">Job link</label>
        <input id="jobLink" name="jobLink" placeholder="https://..." value={form.jobLink} onChange={change} />
      </div>
      <div className="field full">
        <label htmlFor="notes">Notes</label>
        <textarea id="notes" name="notes" placeholder="Anything worth remembering" value={form.notes} onChange={change} />
      </div>

      <div className="form-actions">
        <button type="submit">{application ? 'Save changes' : 'Add application'}</button>
        {application && (
          <button type="button" className="btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default ApplicationForm;
