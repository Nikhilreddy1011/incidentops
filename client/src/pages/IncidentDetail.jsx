import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { addUpdate, deleteIncident, getIncident, updateIncident } from '../api/incidents.js';
import SeverityBadge from '../components/SeverityBadge.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import Timeline from '../components/Timeline.jsx';
import { formatResolutionTime } from '../utils/formatMinutes.js';

const STATUSES = ['Open', 'Investigating', 'Resolved'];

function IncidentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [incident, setIncident] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notFound, setNotFound] = useState(false);

  const [statusUpdating, setStatusUpdating] = useState(false);
  const [statusError, setStatusError] = useState(null);
  const [deleteError, setDeleteError] = useState(null);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      setNotFound(false);

      try {
        const res = await getIncident(id);
        if (!cancelled) setIncident(res.data);
      } catch (err) {
        if (!cancelled) {
          const status = err.response?.status;
          if (status === 404 || status === 400) {
            setNotFound(true);
          } else {
            setError(err.response?.data?.message || 'Failed to load incident');
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [id]);

  async function handleStatusChange(event) {
    const newStatus = event.target.value;
    setStatusUpdating(true);
    setStatusError(null);

    try {
      const res = await updateIncident(id, { status: newStatus });
      setIncident(res.data);
    } catch (err) {
      setStatusError(err.response?.data?.message || 'Failed to update status');
    } finally {
      setStatusUpdating(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete this incident? This cannot be undone.')) return;

    setDeleteError(null);

    try {
      await deleteIncident(id);
      navigate('/incidents');
    } catch (err) {
      setDeleteError(err.response?.data?.message || 'Failed to delete incident');
    }
  }

  async function handleAddUpdate(message) {
    setAdding(true);
    try {
      const res = await addUpdate(id, message);
      setIncident(res.data);
    } finally {
      setAdding(false);
    }
  }

  if (loading) {
    return (
      <div className="page">
        <p className="state-message">Loading…</p>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="page">
        <p className="state-message">Incident not found.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page">
        <p className="state-message state-error">{error}</p>
      </div>
    );
  }

  const resolutionMinutes =
    incident.status === 'Resolved' && incident.resolvedAt && incident.createdAt
      ? (new Date(incident.resolvedAt) - new Date(incident.createdAt)) / 60000
      : null;

  return (
    <div className="page">
      <div className="detail-header">
        <h1>{incident.title}</h1>
        <div className="detail-actions">
          <Link className="btn" to={`/incidents/${id}/edit`}>
            Edit
          </Link>
          <button type="button" className="btn btn-danger" onClick={handleDelete}>
            Delete
          </button>
        </div>
      </div>

      <div className="detail-fields">
        <div className="field-row">
          <span className="field-label">Service</span>
          <span>{incident.service}</span>
        </div>
        <div className="field-row">
          <span className="field-label">Severity</span>
          <SeverityBadge severity={incident.severity} />
        </div>
        <div className="field-row">
          <span className="field-label">Status</span>
          <StatusBadge status={incident.status} />
          <select value={incident.status} onChange={handleStatusChange} disabled={statusUpdating}>
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
        <div className="field-row">
          <span className="field-label">Owner</span>
          <span>{incident.owner || '—'}</span>
        </div>
        <div className="field-row">
          <span className="field-label">Description</span>
          <span>{incident.description || '—'}</span>
        </div>
        <div className="field-row">
          <span className="field-label">Created</span>
          <span>{new Date(incident.createdAt).toLocaleString()}</span>
        </div>
        {incident.resolvedAt && (
          <div className="field-row">
            <span className="field-label">Resolved</span>
            <span>{new Date(incident.resolvedAt).toLocaleString()}</span>
          </div>
        )}
        {resolutionMinutes !== null && (
          <div className="field-row">
            <span className="field-label">Resolution time</span>
            <span>{formatResolutionTime(resolutionMinutes)}</span>
          </div>
        )}
      </div>

      {statusError && <p className="field-error">{statusError}</p>}
      {deleteError && <p className="field-error">{deleteError}</p>}

      <Timeline updates={incident.updates || []} onAddUpdate={handleAddUpdate} adding={adding} />
    </div>
  );
}

export default IncidentDetail;
