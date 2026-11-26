import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  createEmployee,
  deleteEmployee,
  getEmployees,
  updateEmployee,
} from '../api/employeeApi.js';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import EmployeeDetails from '../components/EmployeeDetails.jsx';
import EmployeeForm from '../components/EmployeeForm.jsx';
import EmployeeTable from '../components/EmployeeTable.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Loader from '../components/Loader.jsx';
import SearchFilterBar from '../components/SearchFilterBar.jsx';

function Dashboard() {
  const [employees, setEmployees] = useState([]);
  const [counts, setCounts] = useState({ total: 0, active: 0, inactive: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [viewMode, setViewMode] = useState('table');
  const [sortConfig, setSortConfig] = useState({ key: 'createdAt', direction: 'desc' });

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [viewingEmployee, setViewingEmployee] = useState(null);
  const [deletingEmployee, setDeletingEmployee] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getEmployees({ search, status: statusFilter });
      setEmployees(response.data || []);
      if (response.counts) {
        setCounts(response.counts);
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        'Failed to load employees. Please ensure the backend server is running.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  useEffect(() => {
    if (!successMessage) return;
    const timer = setTimeout(() => setSuccessMessage(''), 4000);
    return () => clearTimeout(timer);
  }, [successMessage]);

  const departmentBreakdown = useMemo(() => {
    const map = new Map();
    employees.forEach((emp) => {
      const dept = emp.department || 'Unassigned';
      map.set(dept, (map.get(dept) || 0) + 1);
    });
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [employees]);

  const displayedEmployees = useMemo(() => {
    const filtered =
      departmentFilter === 'All'
        ? employees
        : employees.filter((emp) => emp.department === departmentFilter);

    const sorted = [...filtered].sort((a, b) => {
      const { key, direction } = sortConfig;
      const factor = direction === 'asc' ? 1 : -1;

      if (key === 'joiningDate' || key === 'createdAt') {
        return (new Date(a[key]).getTime() - new Date(b[key]).getTime()) * factor;
      }

      const valA = String(a[key] || '').toLowerCase();
      const valB = String(b[key] || '').toLowerCase();
      return valA.localeCompare(valB) * factor;
    });

    return sorted;
  }, [employees, departmentFilter, sortConfig]);

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  };

  const handleOpenAdd = () => {
    setEditingEmployee(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (employee) => {
    setEditingEmployee(employee);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingEmployee(null);
  };

  const handleFormSubmit = async (payload) => {
    if (editingEmployee) {
      await updateEmployee(editingEmployee._id, payload);
      setSuccessMessage('Employee updated successfully.');
    } else {
      await createEmployee(payload);
      setSuccessMessage('Employee added successfully.');
    }
    handleCloseForm();
    await fetchEmployees();
  };

  const handleToggleStatus = async (employee) => {
    const nextStatus = employee.status === 'Active' ? 'Inactive' : 'Active';
    setUpdatingId(employee._id);
    setError('');
    try {
      const response = await updateEmployee(employee._id, {
        name: employee.name,
        email: employee.email,
        phone: employee.phone,
        department: employee.department,
        designation: employee.designation,
        joiningDate: new Date(employee.joiningDate).toISOString().split('T')[0],
        status: nextStatus,
      });

      if (viewingEmployee?._id === employee._id && response.data) {
        setViewingEmployee(response.data);
      }
      setSuccessMessage(`${employee.name} marked as ${nextStatus}.`);
      await fetchEmployees();
    } catch (err) {
      const msg = err.response?.data?.message || 'Unable to update employee status.';
      setError(msg);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingEmployee) return;
    setIsDeleting(true);
    setError('');
    try {
      await deleteEmployee(deletingEmployee._id);
      setSuccessMessage(`${deletingEmployee.name} was deleted successfully.`);
      if (viewingEmployee?._id === deletingEmployee._id) {
        setViewingEmployee(null);
      }
      setDeletingEmployee(null);
      await fetchEmployees();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to delete employee. Please try again.';
      setError(msg);
      setDeletingEmployee(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleClearFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setDepartmentFilter('All');
  };

  const hasActiveFilters =
    Boolean(search.trim()) || statusFilter !== 'All' || departmentFilter !== 'All';

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <div className="brand-group">
          <div className="brand-mark" aria-hidden="true">
            EM
          </div>
          <div>
            <h1 className="dashboard-title">People Directory</h1>
            <p className="dashboard-subtitle">
              Employee records, roles, and active status management
            </p>
          </div>
        </div>
        <button type="button" className="btn btn-primary" onClick={handleOpenAdd}>
          + Add Employee
        </button>
      </header>

      {/* Interactive KPI Summary Strip */}
      <section className="summary-grid" aria-label="Employee summary">
        <button
          type="button"
          className={`summary-card ${statusFilter === 'All' ? 'summary-card--selected' : ''}`}
          onClick={() => setStatusFilter('All')}
        >
          <div>
            <p className="summary-label">Total Headcount</p>
            <p className="summary-value tabular-nums">{counts.total}</p>
          </div>
          <span className="summary-indicator">
            <span className="dot dot-neutral" /> All
          </span>
        </button>

        <button
          type="button"
          className={`summary-card ${statusFilter === 'Active' ? 'summary-card--selected' : ''}`}
          onClick={() => setStatusFilter(statusFilter === 'Active' ? 'All' : 'Active')}
        >
          <div>
            <p className="summary-label">Active Employees</p>
            <p className="summary-value tabular-nums">{counts.active}</p>
          </div>
          <span className="summary-indicator">
            <span className="dot dot-active" /> Active
          </span>
        </button>

        <button
          type="button"
          className={`summary-card ${statusFilter === 'Inactive' ? 'summary-card--selected' : ''}`}
          onClick={() => setStatusFilter(statusFilter === 'Inactive' ? 'All' : 'Inactive')}
        >
          <div>
            <p className="summary-label">Inactive Employees</p>
            <p className="summary-value tabular-nums">{counts.inactive}</p>
          </div>
          <span className="summary-indicator">
            <span className="dot dot-inactive" /> Inactive
          </span>
        </button>
      </section>

      {/* Dynamic Department Pills */}
      {departmentBreakdown.length > 0 && (
        <div className="dept-strip" aria-label="Filter by department">
          <span className="dept-strip-label">Departments</span>
          <button
            type="button"
            className={`dept-pill ${departmentFilter === 'All' ? 'dept-pill--active' : ''}`}
            onClick={() => setDepartmentFilter('All')}
          >
            All <span className="dept-pill-count tabular-nums">{employees.length}</span>
          </button>
          {departmentBreakdown.map(([dept, count]) => (
            <button
              key={dept}
              type="button"
              className={`dept-pill ${departmentFilter === dept ? 'dept-pill--active' : ''}`}
              onClick={() => setDepartmentFilter(departmentFilter === dept ? 'All' : dept)}
            >
              {dept} <span className="dept-pill-count tabular-nums">{count}</span>
            </button>
          ))}
        </div>
      )}

      {successMessage && (
        <div className="alert alert-success" role="status" aria-live="polite">
          <span>{successMessage}</span>
          <button
            type="button"
            className="alert-close"
            onClick={() => setSuccessMessage('')}
            aria-label="Dismiss notification"
          >
            &times;
          </button>
        </div>
      )}

      <ErrorMessage message={error} onRetry={fetchEmployees} onDismiss={() => setError('')} />

      <SearchFilterBar
        search={search}
        status={statusFilter}
        viewMode={viewMode}
        onSearchChange={setSearch}
        onStatusChange={setStatusFilter}
        onViewModeChange={setViewMode}
      />

      {/* Active Filter Chips & Result Count */}
      {(hasActiveFilters || !loading) && (
        <div className="active-filters">
          {search.trim() && (
            <span className="filter-chip">
              Search: &ldquo;{search.trim()}&rdquo;
              <button type="button" onClick={() => setSearch('')} aria-label="Remove search filter">
                &times;
              </button>
            </span>
          )}
          {statusFilter !== 'All' && (
            <span className="filter-chip">
              Status: {statusFilter}
              <button
                type="button"
                onClick={() => setStatusFilter('All')}
                aria-label="Remove status filter"
              >
                &times;
              </button>
            </span>
          )}
          {departmentFilter !== 'All' && (
            <span className="filter-chip">
              Department: {departmentFilter}
              <button
                type="button"
                onClick={() => setDepartmentFilter('All')}
                aria-label="Remove department filter"
              >
                &times;
              </button>
            </span>
          )}
          {!loading && (
            <span className="results-meta tabular-nums">
              Showing {displayedEmployees.length}{' '}
              {displayedEmployees.length === 1 ? 'employee' : 'employees'}
            </span>
          )}
        </div>
      )}

      {loading ? (
        <div className="table-card">
          <Loader />
        </div>
      ) : (
        <EmployeeTable
          employees={displayedEmployees}
          viewMode={viewMode}
          sortConfig={sortConfig}
          updatingId={updatingId}
          hasActiveFilters={hasActiveFilters}
          onSort={handleSort}
          onClearFilters={handleClearFilters}
          onToggleStatus={handleToggleStatus}
          onView={setViewingEmployee}
          onEdit={handleOpenEdit}
          onDelete={setDeletingEmployee}
        />
      )}

      <EmployeeForm
        isOpen={isFormOpen}
        initialData={editingEmployee}
        onClose={handleCloseForm}
        onSubmit={handleFormSubmit}
      />

      <EmployeeDetails
        employee={viewingEmployee}
        updatingId={updatingId}
        onClose={() => setViewingEmployee(null)}
        onEdit={handleOpenEdit}
        onToggleStatus={handleToggleStatus}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingEmployee)}
        title="Delete Employee"
        message={
          deletingEmployee
            ? `Are you sure you want to delete ${deletingEmployee.name}? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingEmployee(null)}
      />
    </main>
  );
}

export default Dashboard;
