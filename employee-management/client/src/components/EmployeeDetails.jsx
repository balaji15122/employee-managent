import { useEffect } from 'react';
import { getAvatarStyle, getInitials } from './EmployeeTable.jsx';

const formatDate = (dateValue, useUTC = false) => {
  if (!dateValue) return '—';
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...(useUTC ? { timeZone: 'UTC' } : {}),
  }).format(new Date(dateValue));
};

function EmployeeDetails({ employee, updatingId, onClose, onEdit, onToggleStatus }) {
  useEffect(() => {
    if (!employee) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [employee, onClose]);

  if (!employee) return null;

  const isUpdating = updatingId === employee._id;

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="employee-details-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="drawer">
        <div className="modal-header">
          <h2 id="employee-details-title" className="modal-title">
            Employee Profile
          </h2>
          <button
            type="button"
            className="alert-close"
            onClick={onClose}
            aria-label="Close details drawer"
          >
            &times;
          </button>
        </div>

        <div className="modal-body">
          <div className="drawer-hero">
            <div className="avatar avatar-lg" style={getAvatarStyle(employee.name)}>
              {getInitials(employee.name)}
            </div>
            <div>
              <h3 className="drawer-hero-name">{employee.name}</h3>
              <p className="drawer-hero-role">
                {employee.designation} &bull; {employee.department}
              </p>
            </div>
          </div>

          <div className="details-list">
            <div className="detail-row">
              <span className="detail-label">Status</span>
              <span className="detail-value">
                <span
                  className={`status-pill ${
                    employee.status === 'Active' ? 'badge-active' : 'badge-inactive'
                  }`}
                >
                  <span
                    className={`dot ${
                      employee.status === 'Active' ? 'dot-active' : 'dot-inactive'
                    }`}
                  />
                  {employee.status}
                </span>
              </span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Email</span>
              <span className="detail-value">{employee.email}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Phone</span>
              <span className="detail-value tabular-nums">{employee.phone}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Department</span>
              <span className="detail-value">{employee.department}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Designation</span>
              <span className="detail-value">{employee.designation}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Joining Date</span>
              <span className="detail-value tabular-nums">
                {formatDate(employee.joiningDate, true)}
              </span>
            </div>

            <div className="detail-row">
              <span className="detail-label">Record Created</span>
              <span className="detail-value tabular-nums">{formatDate(employee.createdAt)}</span>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onToggleStatus(employee)}
            disabled={isUpdating}
          >
            {isUpdating
              ? 'Updating...'
              : employee.status === 'Active'
                ? 'Set Inactive'
                : 'Set Active'}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              onClose();
              onEdit(employee);
            }}
          >
            Edit Employee
          </button>
        </div>
      </aside>
    </div>
  );
}

export default EmployeeDetails;
