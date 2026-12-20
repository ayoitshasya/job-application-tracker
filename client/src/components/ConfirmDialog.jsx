import { useEffect, useRef } from 'react';

// A simple confirm dialog. Closes on Cancel, the Escape key or a click on the dark overlay.
function ConfirmDialog({ application, onConfirm, onCancel }) {
  const cancelRef = useRef(null);

  // Move focus to Cancel (the safe choice) when the dialog opens.
  useEffect(() => {
    cancelRef.current?.focus();
  }, []);

  // Close on Escape.
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onCancel]);

  return (
    // Only a click on the overlay itself (not on the card) closes the dialog.
    <div
      className="dialog-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div
        className="dialog-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        aria-describedby="dialog-message"
      >
        <h2 id="dialog-title">Delete application?</h2>
        <p id="dialog-message">
          Are you sure you want to delete <strong>{application.company}</strong> ({application.role})? This
          cannot be undone.
        </p>
        <div className="dialog-actions">
          <button ref={cancelRef} type="button" className="btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="btn-danger" onClick={onConfirm}>
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDialog;
