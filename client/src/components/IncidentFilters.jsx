import { useEffect, useState } from 'react';
import { useDebounce } from '../hooks/useDebounce.js';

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
        <option value="P1">P1</option>
        <option value="P2">P2</option>
        <option value="P3">P3</option>
        <option value="P4">P4</option>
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
