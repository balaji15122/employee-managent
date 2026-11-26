const AVATAR_PALETTE = [
  { bg: '#eef2ff', fg: '#3730a3' },
  { bg: '#ecfdf5', fg: '#065f46' },
  { bg: '#fef3c7', fg: '#92400e' },
  { bg: '#fce7f3', fg: '#9d174d' },
  { bg: '#e0f2fe', fg: '#075985' },
  { bg: '#f3e8ff', fg: '#6b21a8' },
];

export const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export const getAvatarStyle = (name = '') => {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const palette = AVATAR_PALETTE[Math.abs(hash) % AVATAR_PALETTE.length];
  return { backgroundColor: palette.bg, color: palette.fg };
};

const formatDate = (dateValue) => {
  if (!dateValue) return '—';
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(dateValue));
};

function SortHeader({ label, sortKey, sortConfig, onSort }) {
  const isActive = sortConfig.key === sortKey;
  const arrow = isActive ? (sortConfig.direction === 'asc' ? '↑' : '↓') : '↕';

  return (
    <button type="button" className="sort-btn" onClick={() => onSort(sortKey)}>
      <span>{label}</span>
      <span style={{ opacity: isActive ? 1 : 0.45 }}>{arrow}</span>
    </button>
  );
}

function EmployeeTable({
  employees,
  viewMode,
  sortConfig,
  updatingId,
  hasActiveFilters,
  onSort,
  onClearFilters,
  onToggleStatus,
  onView,
  onEdit,
  onDelete,
}) {
  if (employees.length === 0) {
    return (
      <div className="table-card">
        <div className="empty-state">
          <h3>{hasActiveFilters ? 'No matching employees' : 'No employees found'}</h3>
          <p>
            {hasActiveFilters
              ? 'Try adjusting your search query, department, or status filter.'
              : 'Get started by adding your first employee record.'}
          </p>
          {hasActiveFilters && (
            <button type="button" className="btn btn-secondary" onClick={onClearFilters}>
              Clear All Filters
            </button>
          )}
        </div>
      </div>
    );
  }

  if (viewMode === 'grid') {
    return (
      <div className="employee-grid">
        {employees.map((employee) => {
          const isUpdating = updatingId === employee._id;
          return (
            <article key={employee._id} className="grid-card">
              <div className="grid-card-header">
                <div className="identity-cell">
                  <div className="avatar" style={getAvatarStyle(employee.name)}>
                    {getInitials(employee.name)}
                  </div>
                  <div>
                    <div className="employee-name">{employee.name}</div>
                    <div className="employee-email-sub">{employee.designation}</div>
                  </div>
                </div>
                <button
                  type="button"
                  className={`status-pill ${
                    employee.status === 'Active' ? 'badge-active' : 'badge-inactive'
                  }`}
                  onClick={() => onToggleStatus(employee)}
                  disabled={isUpdating}
                  title="Click to toggle status"
                >
                  <span
                    className={`dot ${
                      employee.status === 'Active' ? 'dot-active' : 'dot-inactive'
                    }`}
                  />
                  {isUpdating ? 'Updating...' : employee.status}
                </button>
              </div>

              <div className="grid-card-meta">
                <div>
                  <span className="grid-card-meta-label">Department</span>
                  <span>{employee.department}</span>
                </div>
                <div>
                  <span className="grid-card-meta-label">Joined</span>
                  <span className="tabular-nums">{formatDate(employee.joiningDate)}</span>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <span className="grid-card-meta-label">Email</span>
                  <span style={{ wordBreak: 'break-word' }}>{employee.email}</span>
                </div>
              </div>

              <div className="grid-card-footer">
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => onView(employee)}
                >
                  View
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onEdit(employee)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="btn btn-ghost-danger btn-sm"
                  onClick={() => onDelete(employee)}
                >
                  Delete
                </button>
              </div>
            </article>
          );
        })}
      </div>
    );
  }

  return (
    <div className="table-card">
      {/* Desktop & Tablet Table */}
      <div className="table-responsive">
        <table className="employee-table">
          <thead>
            <tr>
              <th>
                <SortHeader label="Employee" sortKey="name" sortConfig={sortConfig} onSort={onSort} />
              </th>
              <th>
                <SortHeader
                  label="Department"
                  sortKey="department"
                  sortConfig={sortConfig}
                  onSort={onSort}
                />
              </th>
              <th>Designation</th>
              <th>
                <SortHeader
                  label="Joined"
                  sortKey="joiningDate"
                  sortConfig={sortConfig}
                  onSort={onSort}
                />
              </th>
              <th>
                <SortHeader
                  label="Status"
                  sortKey="status"
                  sortConfig={sortConfig}
                  onSort={onSort}
                />
              </th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((employee) => {
              const isUpdating = updatingId === employee._id;
              return (
                <tr key={employee._id}>
                  <td>
                    <div className="identity-cell">
                      <div className="avatar" style={getAvatarStyle(employee.name)}>
                        {getInitials(employee.name)}
                      </div>
                      <div>
                        <div className="employee-name">{employee.name}</div>
                        <div className="employee-email-sub">{employee.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>{employee.department}</td>
                  <td>{employee.designation}</td>
                  <td className="tabular-nums">{formatDate(employee.joiningDate)}</td>
                  <td>
                    <button
                      type="button"
                      className={`status-pill ${
                        employee.status === 'Active' ? 'badge-active' : 'badge-inactive'
                      }`}
                      onClick={() => onToggleStatus(employee)}
                      disabled={isUpdating}
                      title="Click to toggle status"
                    >
                      <span
                        className={`dot ${
                          employee.status === 'Active' ? 'dot-active' : 'dot-inactive'
                        }`}
                      />
                      {isUpdating ? 'Saving...' : employee.status}
                    </button>
                  </td>
                  <td>
                    <div className="actions-cell">
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => onView(employee)}
                      >
                        View
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => onEdit(employee)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost-danger btn-sm"
                        onClick={() => onDelete(employee)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Card Layout */}
      <div className="mobile-card-list">
        {employees.map((employee) => {
          const isUpdating = updatingId === employee._id;
          return (
            <article key={employee._id} className="mobile-employee-card">
              <div className="mobile-card-top">
                <div className="identity-cell">
                  <div className="avatar" style={getAvatarStyle(employee.name)}>
                    {getInitials(employee.name)}
                  </div>
                  <div>
                    <div className="employee-name">{employee.name}</div>
                    <div className="mobile-card-meta">{employee.designation}</div>
                  </div>
                </div>
                <button
                  type="button"
                  className={`status-pill ${
                    employee.status === 'Active' ? 'badge-active' : 'badge-inactive'
                  }`}
                  onClick={() => onToggleStatus(employee)}
                  disabled={isUpdating}
                >
                  {isUpdating ? '...' : employee.status}
                </button>
              </div>
              <div className="mobile-card-meta">{employee.email}</div>
              <div className="mobile-card-meta">
                {employee.department} &bull; Joined {formatDate(employee.joiningDate)}
              </div>
              <div className="mobile-card-actions">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onView(employee)}
                >
                  View
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onEdit(employee)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="btn btn-ghost-danger btn-sm"
                  onClick={() => onDelete(employee)}
                >
                  Delete
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export default EmployeeTable;
