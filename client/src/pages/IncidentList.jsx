import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getIncidents } from '../api/incidents.js';
import IncidentFilters from '../components/IncidentFilters.jsx';
import SeverityBadge from '../components/SeverityBadge.jsx';
import StatusBadge from '../components/StatusBadge.jsx';

function IncidentList() {
  const [filters, setFilters] = useState({ status: '', severity: '', service: '', search: '' });
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const handleFilterChange = useCallback((newFilters) => {
    setFilters(newFilters);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.severity) params.severity = filters.severity;
      if (filters.service) params.service = filters.service;
      if (filters.search) params.search = filters.search;

      try {
        const res = await getIncidents(params);
        if (!cancelled) setIncidents(res.data);
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || 'Failed to load incidents');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [filters]);

  return (
    <div className="page">
      <h1>Incidents</h1>

      <IncidentFilters onChange={handleFilterChange} />

      {loading && <p className="state-message">Loading…</p>}
      {!loading && error && <p className="state-message state-error">{error}</p>}
      {!loading && !error && incidents.length === 0 && (
        <p className="state-message">No incidents found.</p>
      )}
      {!loading && !error && incidents.length > 0 && (
        <table className="incident-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Service</th>
              <th>Severity</th>
              <th>Status</th>
              <th>Owner</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {incidents.map((incident) => (
              <tr key={incident._id}>
                <td>
                  <Link to={`/incidents/${incident._id}`}>{incident.title}</Link>
                </td>
                <td>{incident.service}</td>
                <td>
                  <SeverityBadge severity={incident.severity} />
                </td>
                <td>
                  <StatusBadge status={incident.status} />
                </td>
                <td>{incident.owner || '—'}</td>
                <td>{new Date(incident.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default IncidentList;
