import { useEffect, useState } from 'react';
import { useDebounce } from '../hooks/useDebounce.js';
import { SEVERITY_OPTIONS } from '../constants/severity.js';

function IncidentFilters({ onChange }) {
  const [status, setStatus] = useState('');
  const [severity, setSeverity] = useState('');
  const [service, setService] = useState('');
  const [search, setSearch] = useState('');

  const debouncedSearch = useDebounce(search, 300);

  useEffect(() => {
    onChange({ status, severity, service, search: debouncedSearch });
  }, [status, severity, service, debouncedSearch, onChange]);

  return (
    <div className="filters">
      <select value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="">Any status</option>
        <option value="Open">Open</option>
        <option value="Investigating">Investigating</option>
        <option value="Resolved">Resolved</option>
      </select>

      <select value={severity} onChange={(e) => setSeverity(e.target.value)}>
        <option value="">Any severity</option>
        {SEVERITY_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      <input
        type="text"
        placeholder="Service"
        value={service}
        onChange={(e) => setService(e.target.value)}
      />

      <input
        type="text"
        placeholder="Search by title"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
    </div>
  );
}

export default IncidentFilters;