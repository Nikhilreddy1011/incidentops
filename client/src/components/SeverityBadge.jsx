const SEVERITY_CLASSES = {
  P1: 'severity-badge severity-p1',
  P2: 'severity-badge severity-p2',
  P3: 'severity-badge severity-p3',
  P4: 'severity-badge severity-p4',
};

function SeverityBadge({ severity }) {
  const className = SEVERITY_CLASSES[severity] || 'severity-badge severity-p4';
  return <span className={className}>{severity}</span>;
}

export default SeverityBadge;
