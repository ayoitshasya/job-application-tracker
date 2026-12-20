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
import TopBar from './components/TopBar.jsx';

function App() {
  const [applications, setApplications] = useState([]);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null); // the application being edited, if any
  const [error, setError] = useState('');
  const [toDelete, setToDelete] = useState(null); // the application waiting for delete confirmation
  const [addCount, setAddCount] = useState(0); // goes up after each successful add, to reset the form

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
        setAddCount((n) => n + 1); // only reached if the add succeeded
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
      // If this application was open in the form, go back to Add application.
      if (editing && editing._id === application._id) setEditing(null);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <TopBar applications={applications} />
      <main className="container">
        {error && <p className="error">{error}</p>}
        {/* Two columns on desktop: form on the left, filters and list on the right */}
        <div className="layout">
          <aside className="sidebar">
            {/* The key resets the form when switching between add and edit */}
            <ApplicationForm
              key={editing ? editing._id : `new-${addCount}`}
              application={editing}
              onSave={handleSave}
              onCancel={() => setEditing(null)}
            />
          </aside>
          <section className="content">
            <FilterBar
              status={status}
              search={search}
              onStatusChange={setStatus}
              onSearchChange={setSearch}
            />
            <ApplicationList applications={applications} onEdit={setEditing} onDelete={setToDelete} />
          </section>
        </div>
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
