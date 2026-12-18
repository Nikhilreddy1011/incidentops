import { useState } from 'react';

function Timeline({ updates, onAddUpdate, adding }) {
  const [message, setMessage] = useState('');
  const [error, setError] = useState(null);

  const sorted = [...updates].reverse();

  async function handleSubmit(event) {
    event.preventDefault();
    if (!message.trim()) return;

    setError(null);

    try {
      await onAddUpdate(message.trim());
      setMessage('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add update');
    }
  }

  return (
    <div className="timeline">
      <h2>Timeline</h2>

      {sorted.length === 0 ? (
        <p className="state-message">No updates yet.</p>
      ) : (
        <ul className="timeline-list">
          {sorted.map((update, index) => (
            <li className="timeline-item" key={update._id || index}>
              <span className="timeline-message">{update.message}</span>
              <span className="timeline-time">{new Date(update.createdAt).toLocaleString()}</span>
            </li>
          ))}
        </ul>
      )}

      <form className="timeline-form" onSubmit={handleSubmit}>
        <input
          type="text"
          maxLength={500}
          placeholder="Add an update"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          disabled={adding}
        />
        <button type="submit" className="btn" disabled={adding || !message.trim()}>
          {adding ? 'Adding…' : 'Add update'}
        </button>
      </form>
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}

export default Timeline;
