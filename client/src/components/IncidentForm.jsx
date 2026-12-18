import { useEffect, useState } from 'react';
import { CATEGORIES, PRIORITIES, STATUSES } from '../constants/incidents';
import { ErrorBanner } from './StateFeedback';

const EMPTY_FORM = {
  title: '',
  serviceName: '',
  category: 'Infrastructure',
  priority: 'Medium',
  status: 'Open',
  assignedTo: '',
  description: '',
};

function validateFormValues(values) {
  const errors = {};
  const title = values.title.trim();
  const serviceName = values.serviceName.trim();
  const category = values.category.trim();
  const description = values.description.trim();
  const assignedTo = values.assignedTo.trim();

  if (!title) {
    errors.title = 'Title is required';
  } else if (title.length < 3) {
    errors.title = 'Title must be at least 3 characters';
  } else if (title.length > 120) {
    errors.title = 'Title cannot exceed 120 characters';
  }

  if (!serviceName) {
    errors.serviceName = 'Service name is required';
  } else if (serviceName.length > 80) {
    errors.serviceName = 'Service name cannot exceed 80 characters';
  }

  if (!category) {
    errors.category = 'Category is required';
  } else if (category.length > 60) {
    errors.category = 'Category cannot exceed 60 characters';
  }

  if (!description) {
    errors.description = 'Description is required';
  } else if (description.length < 10) {
    errors.description = 'Description must be at least 10 characters';
  } else if (description.length > 2000) {
    errors.description = 'Description cannot exceed 2000 characters';
  }

  if (assignedTo.length > 80) {
    errors.assignedTo = 'Assigned To cannot exceed 80 characters';
  }

  return errors;
}

/**
 * Reusable controlled form for creating and editing incidents.
 */
export default function IncidentForm({
  initialValues,
  onSubmit,
  onCancel,
  submitLabel = 'Create Incident',
}) {
  const [values, setValues] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!initialValues) {
      setValues(EMPTY_FORM);
      return;
    }

    setValues({
      title: initialValues.title ?? '',
      serviceName: initialValues.serviceName ?? '',
      category: initialValues.category ?? 'Infrastructure',
      priority: initialValues.priority ?? 'Medium',
      status: initialValues.status ?? 'Open',
      assignedTo:
        initialValues.assignedTo === 'Unassigned'
          ? ''
          : initialValues.assignedTo ?? '',
      description: initialValues.description ?? '',
    });
  }, [initialValues]);

  const categoryOptions = CATEGORIES.includes(values.category)
    ? CATEGORIES
    : [values.category, ...CATEGORIES].filter(Boolean);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');

    const validationErrors = validateFormValues(values);
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        title: values.title.trim(),
        serviceName: values.serviceName.trim(),
        category: values.category.trim(),
        priority: values.priority,
        status: values.status,
        assignedTo: values.assignedTo.trim(),
        description: values.description.trim(),
      });
    } catch (err) {
      setServerError(err.message || 'Unable to save incident.');
      if (Array.isArray(err.errors) && err.errors.length > 0) {
        const mapped = {};
        for (const item of err.errors) {
          if (item.field) mapped[item.field] = item.message;
        }
        setFieldErrors(mapped);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="form-card" onSubmit={handleSubmit} noValidate>
      <ErrorBanner message={serverError} />

      <div className="form-grid">
        <div className="form-group form-group--full">
          <label htmlFor="incident-title" className="form-label">
            Incident Title <span className="required-star">*</span>
          </label>
          <input
            id="incident-title"
            name="title"
            type="text"
            className={`form-input${fieldErrors.title ? ' form-input--error' : ''}`}
            placeholder="e.g., Auth Gateway 502 Errors in us-east-1"
            value={values.title}
            onChange={handleChange}
            disabled={submitting}
            required
          />
          {fieldErrors.title && (
            <span className="field-error">{fieldErrors.title}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="incident-service" className="form-label">
            Service Name <span className="required-star">*</span>
          </label>
          <input
            id="incident-service"
            name="serviceName"
            type="text"
            className={`form-input${fieldErrors.serviceName ? ' form-input--error' : ''}`}
            placeholder="e.g., auth-api, billing-worker"
            value={values.serviceName}
            onChange={handleChange}
            disabled={submitting}
            required
          />
          {fieldErrors.serviceName && (
            <span className="field-error">{fieldErrors.serviceName}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="incident-category" className="form-label">
            Category <span className="required-star">*</span>
          </label>
          <select
            id="incident-category"
            name="category"
            className={`form-select${fieldErrors.category ? ' form-input--error' : ''}`}
            value={values.category}
            onChange={handleChange}
            disabled={submitting}
          >
            {categoryOptions.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {fieldErrors.category && (
            <span className="field-error">{fieldErrors.category}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="incident-priority" className="form-label">
            Priority
          </label>
          <select
            id="incident-priority"
            name="priority"
            className="form-select"
            value={values.priority}
            onChange={handleChange}
            disabled={submitting}
          >
            {PRIORITIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="incident-status" className="form-label">
            Status
          </label>
          <select
            id="incident-status"
            name="status"
            className="form-select"
            value={values.status}
            onChange={handleChange}
            disabled={submitting}
          >
            {STATUSES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group form-group--full">
          <label htmlFor="incident-assigned" className="form-label">
            Assigned To
          </label>
          <input
            id="incident-assigned"
            name="assignedTo"
            type="text"
            className={`form-input${fieldErrors.assignedTo ? ' form-input--error' : ''}`}
            placeholder="Engineer or team name (defaults to Unassigned)"
            value={values.assignedTo}
            onChange={handleChange}
            disabled={submitting}
          />
          {fieldErrors.assignedTo && (
            <span className="field-error">{fieldErrors.assignedTo}</span>
          )}
        </div>

        <div className="form-group form-group--full">
          <label htmlFor="incident-description" className="form-label">
            Description <span className="required-star">*</span>
          </label>
          <textarea
            id="incident-description"
            name="description"
            rows={5}
            className={`form-textarea${fieldErrors.description ? ' form-input--error' : ''}`}
            placeholder="Describe impact, symptoms, affected endpoints, and mitigation steps..."
            value={values.description}
            onChange={handleChange}
            disabled={submitting}
            required
          />
          {fieldErrors.description && (
            <span className="field-error">{fieldErrors.description}</span>
          )}
        </div>
      </div>

      <div className="form-actions">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onCancel}
          disabled={submitting}
        >
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
