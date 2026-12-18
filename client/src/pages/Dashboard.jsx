import { useEffect, useState } from 'react';
import { getStats } from '../api/incidents.js';
import SeverityBadge from '../components/SeverityBadge.jsx';

const SEVERITIES = ['P1', 'P2', 'P3', 'P4'];

function formatResolutionTime(minutes) {
  if (!minutes) return '—';
  const hours = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
}

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const res = await getStats();
        if (!cancelled) setStats(res.data);
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || 'Failed to load stats');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="page">
        <p className="state-message">Loading…</p>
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

  const { total, byStatus, openBySeverity, avgResolutionMinutes } = stats;

  return (
    <div className="page">
      <h1>Dashboard</h1>

      <div className="stat-grid">
        <div className="stat-card">
          <span className="stat-label">Total</span>
          <span className="stat-value">{total}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Open</span>
          <span className="stat-value">{byStatus.Open ?? 0}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Investigating</span>
          <span className="stat-value">{byStatus.Investigating ?? 0}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Resolved</span>
          <span className="stat-value">{byStatus.Resolved ?? 0}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Avg. resolution time</span>
          <span className="stat-value">{formatResolutionTime(avgResolutionMinutes)}</span>
        </div>
      </div>

      <h2>Open incidents by severity</h2>
      <div className="stat-grid">
        {SEVERITIES.map((severity) => (
          <div className="stat-card" key={severity}>
            <SeverityBadge severity={severity} />
            <span className="stat-value">{openBySeverity[severity] ?? 0}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Dashboard;
