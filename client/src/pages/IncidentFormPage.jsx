import { useParams } from 'react-router-dom';

function IncidentFormPage() {
  const { id } = useParams();

  return (
    <div className="page">
      <h1>{id ? 'Edit Incident' : 'New Incident'}</h1>
      <p>Coming soon{id ? ` — incident ${id}` : ''}</p>
    </div>
  );
}

export default IncidentFormPage;
