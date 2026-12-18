export function validateIncident(values) {
  const errors = {};

  if (!values.title || !values.title.trim()) {
    errors.title = 'Title is required';
  } else if (values.title.length > 100) {
    errors.title = 'Title cannot exceed 100 characters';
  }

  if (!values.service || !values.service.trim()) {
    errors.service = 'Service is required';
  }

  if (!values.severity) {
    errors.severity = 'Severity is required';
  }

  if (values.description && values.description.length > 1000) {
    errors.description = 'Description cannot exceed 1000 characters';
  }

  return errors;
}
