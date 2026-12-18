const STATUS_CLASSES = {
  Open: 'status-badge status-open',
  Investigating: 'status-badge status-investigating',
  Resolved: 'status-badge status-resolved',
};

function StatusBadge({ status }) {
  const className = STATUS_CLASSES[status] || 'status-badge status-open';
  return <span className={className}>{status}</span>;
}

export default StatusBadge;
