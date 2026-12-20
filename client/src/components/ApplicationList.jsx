import ApplicationRow from './ApplicationRow.jsx';

// Shows all applications, or a message when there are none.
function ApplicationList({ applications, onEdit, onDelete }) {
  if (applications.length === 0) return <p>No applications found.</p>;

  return (
    <ul className="application-list">
      {applications.map((a) => (
        <ApplicationRow key={a._id} application={a} onEdit={onEdit} onDelete={onDelete} />
      ))}
    </ul>
  );
}

export default ApplicationList;
