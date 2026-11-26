import { useEffect, useState } from 'react';

const INITIAL_FORM = {
  name: '',
  email: '',
  phone: '',
  department: '',
  designation: '',
  joiningDate: '',
  status: 'Active',
};

const getTodayDateString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatForDateInput = (isoDate) => {
  if (!isoDate) return '';
  return new Date(isoDate).toISOString().split('T')[0];
};

function EmployeeForm({ isOpen, initialData, onClose, onSubmit }) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isEditMode = Boolean(initialData);
  const todayStr = getTodayDateString();

  useEffect(() => {
    if (!isOpen) return;

    if (initialData) {
      setFormData({
        name: initialData.name || '',
        email: initialData.email || '',
        phone: initialData.phone || '',
        department: initialData.department || '',
        designation: initialData.designation || '',
        joiningDate: formatForDateInput(initialData.joiningDate),
        status: initialData.status || 'Active',
      });
    } else {
      setFormData(INITIAL_FORM);
    }
    setFieldErrors({});
    setFormError('');
  }, [isOpen, initialData]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const validate = () => {
    const errors = {};
    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedPhone = formData.phone.trim();
    const trimmedDepartment = formData.department.trim();
    const trimmedDesignation = formData.designation.trim();

    if (!trimmedName) {
      errors.name = 'Name is required';
    } else if (trimmedName.length < 2 || trimmedName.length > 100) {
      errors.name = 'Name must be between 2 and 100 characters';
    }

    if (!trimmedEmail) {
      errors.email = 'Email is required';
    } else if (!/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      errors.email = 'Please provide a valid email address';
    }

    if (!trimmedPhone) {
      errors.phone = 'Phone number is required';
    } else if (!/^\d{10}$/.test(trimmedPhone)) {
      errors.phone = 'Phone number must be a valid 10-digit number';
    }

    if (!trimmedDepartment) {
      errors.department = 'Department is required';
    }

    if (!trimmedDesignation) {
      errors.designation = 'Designation is required';
    }

    if (!formData.joiningDate) {
      errors.joiningDate = 'Joining date is required';
    } else if (formData.joiningDate > todayStr) {
      errors.joiningDate = 'Joining date cannot be in the future';
    }

    if (!['Active', 'Inactive'].includes(formData.status)) {
      errors.status = 'Status must be Active or Inactive';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (formError) {
      setFormError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!validate()) return;

    setSubmitting(true);
    try {
      await onSubmit({
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        department: formData.department.trim(),
        designation: formData.designation.trim(),
        joiningDate: formData.joiningDate,
        status: formData.status,
      });
    } catch (error) {
      const responseData = error.response?.data;
      const apiErrors = responseData?.data?.errors;

      if (Array.isArray(apiErrors) && apiErrors.length > 0) {
        const mappedErrors = {};
        apiErrors.forEach((err) => {
          if (err.field && !mappedErrors[err.field]) {
            mappedErrors[err.field] = err.message;
          }
        });
        setFieldErrors((prev) => ({ ...prev, ...mappedErrors }));
      }

      setFormError(
        responseData?.message || 'Unable to save employee. Please check your input and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="employee-form-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className="modal">
        <div className="modal-header">
          <h2 id="employee-form-title" className="modal-title">
            {isEditMode ? 'Edit Employee' : 'Add Employee'}
          </h2>
          <button
            type="button"
            className="alert-close"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">
            {formError && (
              <div className="alert alert-error" role="alert">
                <span>{formError}</span>
              </div>
            )}

            <div className="form-grid">
              <div className="form-group form-group--full">
                <label htmlFor="emp-name" className="form-label">
                  Full Name
                </label>
                <input
                  id="emp-name"
                  name="name"
                  type="text"
                  className={`input ${fieldErrors.name ? 'input-error' : ''}`}
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Aarav Sharma"
                  disabled={submitting}
                />
                {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="emp-email" className="form-label">
                  Email Address
                </label>
                <input
                  id="emp-email"
                  name="email"
                  type="email"
                  className={`input ${fieldErrors.email ? 'input-error' : ''}`}
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="e.g. aarav@company.com"
                  disabled={submitting}
                />
                {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="emp-phone" className="form-label">
                  Phone Number
                </label>
                <input
                  id="emp-phone"
                  name="phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  className={`input ${fieldErrors.phone ? 'input-error' : ''}`}
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="10-digit number"
                  disabled={submitting}
                />
                {fieldErrors.phone && <span className="field-error">{fieldErrors.phone}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="emp-department" className="form-label">
                  Department
                </label>
                <input
                  id="emp-department"
                  name="department"
                  type="text"
                  list="department-suggestions"
                  className={`input ${fieldErrors.department ? 'input-error' : ''}`}
                  value={formData.department}
                  onChange={handleChange}
                  placeholder="e.g. Engineering"
                  disabled={submitting}
                />
                <datalist id="department-suggestions">
                  <option value="Engineering" />
                  <option value="HR" />
                  <option value="Sales" />
                  <option value="Marketing" />
                  <option value="Finance" />
                  <option value="Operations" />
                </datalist>
                {fieldErrors.department && (
                  <span className="field-error">{fieldErrors.department}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="emp-designation" className="form-label">
                  Designation
                </label>
                <input
                  id="emp-designation"
                  name="designation"
                  type="text"
                  className={`input ${fieldErrors.designation ? 'input-error' : ''}`}
                  value={formData.designation}
                  onChange={handleChange}
                  placeholder="e.g. Senior Software Engineer"
                  disabled={submitting}
                />
                {fieldErrors.designation && (
                  <span className="field-error">{fieldErrors.designation}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="emp-joiningDate" className="form-label">
                  Joining Date
                </label>
                <input
                  id="emp-joiningDate"
                  name="joiningDate"
                  type="date"
                  max={todayStr}
                  className={`input ${fieldErrors.joiningDate ? 'input-error' : ''}`}
                  value={formData.joiningDate}
                  onChange={handleChange}
                  disabled={submitting}
                />
                {fieldErrors.joiningDate && (
                  <span className="field-error">{fieldErrors.joiningDate}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="emp-status" className="form-label">
                  Status
                </label>
                <select
                  id="emp-status"
                  name="status"
                  className={`select ${fieldErrors.status ? 'input-error' : ''}`}
                  value={formData.status}
                  onChange={handleChange}
                  disabled={submitting}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
                {fieldErrors.status && <span className="field-error">{fieldErrors.status}</span>}
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : isEditMode ? 'Update Employee' : 'Add Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EmployeeForm;
