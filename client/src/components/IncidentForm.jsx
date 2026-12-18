import { SEVERITY_OPTIONS } from '../constants/severity.js';

const STATUSES = ['Open', 'Investigating', 'Resolved'];

function IncidentForm({ values, fieldErrors, generalErrors, isEditMode, saving, onChange, onSubmit }) {
  return (
    <form className="incident-form" onSubmit={onSubmit} noValidate>
      {generalErrors.length > 0 && (
        <ul className="form-general-errors">
          {generalErrors.map((message, index) => (
            <li key={index}>{message}</li>
          ))}
        </ul>
      )}

      <div className="field-group">
        <label htmlFor="title">Title</label>
        <input
          id="title"
          type="text"
          maxLength={100}
          value={values.title}
          onChange={(e) => onChange('title', e.target.value)}
        />
        {fieldErrors.title && <span className="field-error">{fieldErrors.title}</span>}
      </div>

      <div className="field-group">
        <label htmlFor="service">Service</label>
        <input
          id="service"
          type="text"
          value={values.service}
          onChange={(e) => onChange('service', e.target.value)}
        />
        {fieldErrors.service && <span className="field-error">{fieldErrors.service}</span>}
      </div>

      <div className="field-group">
        <label htmlFor="severity">Severity</label>
        <select
          id="severity"
          value={values.severity}
          onChange={(e) => onChange('severity', e.target.value)}
        >
          <option value="">Select severity</option>
          {SEVERITY_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {fieldErrors.severity && <span className="field-error">{fieldErrors.severity}</span>}
      </div>

      {isEditMode && (
        <div className="field-group">
          <label htmlFor="status">Status</label>
          <select
            id="status"
            value={values.status}
            onChange={(e) => onChange('status', e.target.value)}
          >
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="field-group">
        <label htmlFor="owner">Owner</label>
        <input
          id="owner"
          type="text"
          value={values.owner}
          onChange={(e) => onChange('owner', e.target.value)}
        />
        {fieldErrors.owner && <span className="field-error">{fieldErrors.owner}</span>}
      </div>

      <div className="field-group">
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          maxLength={1000}
          rows={5}
          value={values.description}
          onChange={(e) => onChange('description', e.target.value)}
        />
        {fieldErrors.description && <span className="field-error">{fieldErrors.description}</span>}
      </div>

      <button type="submit" className="btn" disabled={saving}>
        {saving ? 'Saving…' : 'Save'}
      </button>
    </form>
  );
}

export default IncidentForm;