import { useState } from 'react';
import { STATUSES } from './FilterBar.jsx';

const today = () => new Date().toISOString().slice(0, 10);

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
      <input name="company" placeholder="Company" value={form.company} onChange={change} required />
      <input name="role" placeholder="Role" value={form.role} onChange={change} required />
      <select name="status" value={form.status} onChange={change}>
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
      <input name="dateApplied" type="date" value={form.dateApplied} onChange={change} />
      <input name="jobLink" placeholder="Job link (https://...)" value={form.jobLink} onChange={change} />
      <textarea name="notes" placeholder="Notes" value={form.notes} onChange={change} />
      <div>
        <button type="submit">{application ? 'Save changes' : 'Add'}</button>
        {application && (
          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default ApplicationForm;
