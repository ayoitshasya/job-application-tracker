import { useEffect, useState } from 'react';
import {
  getApplications,
  createApplication,
  updateApplication,
  deleteApplication,
} from './api/applications.js';
import ApplicationForm from './components/ApplicationForm.jsx';
import ApplicationList from './components/ApplicationList.jsx';
import FilterBar from './components/FilterBar.jsx';
import ConfirmDialog from './components/ConfirmDialog.jsx';

function App() {
  const [applications, setApplications] = useState([]);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null); // the application being edited, if any
  const [error, setError] = useState('');
  const [toDelete, setToDelete] = useState(null); // the application waiting for delete confirmation

  // Load the list again whenever the filters change.
  const load = async () => {
    try {
      setApplications(await getApplications({ status, search }));
      setError('');
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, [status, search]);

  // Create a new application, or save changes to the one being edited.
  const handleSave = async (data) => {
    try {
      if (editing) {
        await updateApplication(editing._id, data);
        setEditing(null);
      } else {
        await createApplication(data);
      }
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  // Delete runs only after the user confirms in the dialog.
  const confirmDelete = async () => {
    const application = toDelete;
    setToDelete(null);
    try {
      await deleteApplication(application._id);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <h1>Job Application Tracker</h1>
          <p>Keep every application, status and follow-up in one place.</p>
        </div>
      </header>
      <main className="container">
      {error && <p className="error">{error}</p>}
      {/* The key resets the form when switching between add and edit */}
      <ApplicationForm
        key={editing ? editing._id : 'new'}
        application={editing}
        onSave={handleSave}
        onCancel={() => setEditing(null)}
      />
      <FilterBar
        status={status}
        search={search}
        onStatusChange={setStatus}
        onSearchChange={setSearch}
      />
      <ApplicationList applications={applications} onEdit={setEditing} onDelete={setToDelete} />
      </main>
      {toDelete && (
        <ConfirmDialog
          application={toDelete}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </>
  );
}

export default App;
