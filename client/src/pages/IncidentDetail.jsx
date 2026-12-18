import { useParams } from 'react-router-dom';

function IncidentDetail() {
  const { id } = useParams();

  return (
    <div className="page">
      <h1>Incident Detail</h1>
      <p>Coming soon — incident {id}</p>
    </div>
  );
}

export default IncidentDetail;
