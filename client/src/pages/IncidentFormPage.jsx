import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createIncident, getIncident, updateIncident } from '../api/incidents.js';
import IncidentForm from '../components/IncidentForm.jsx';
import { validateIncident } from '../utils/validateIncident.js';

const EMPTY_VALUES = {
  title: '',
  service: '',
  severity: '',
  owner: '',
  description: '',
  status: 'Open',
};

function parseApiError(err) {
  const data = err.response?.data;
  const fieldErrors = {};
  const generalErrors = [];

  if (data?.errors && Array.isArray(data.errors)) {
    data.errors.forEach((item) => {
      if (typeof item === 'string') {
        generalErrors.push(item);
      } else if (item?.path) {
        fieldErrors[item.path] = item.msg;
      } else if (item?.msg) {
        generalErrors.push(item.msg);
      }
    });
  } else {
    generalErrors.push(data?.message || 'Something went wrong. Please try again.');
  }

  return { fieldErrors, generalErrors };
}

function IncidentFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const [values, setValues] = useState(EMPTY_VALUES);
  const [loading, setLoading] = useState(isEditMode);
  const [loadError, setLoadError] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [generalErrors, setGeneralErrors] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEditMode) return;

    let cancelled = false;

    async function load() {
      setLoading(true);
      setLoadError(null);
      setNotFound(false);

      try {
        const res = await getIncident(id);
        if (!cancelled) {
          setValues({
            title: res.data.title || '',
            service: res.data.service || '',
            severity: res.data.severity || '',
            owner: res.data.owner || '',
            description: res.data.description || '',
            status: res.data.status || 'Open',
          });
        }
      } catch (err) {
        if (!cancelled) {
          const status = err.response?.status;
          if (status === 404 || status === 400) {
            setNotFound(true);
          } else {
            setLoadError(err.response?.data?.message || 'Failed to load incident');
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
  }, [id, isEditMode]);

  function handleChange(field, value) {
    setValues((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const validationErrors = validateIncident(values);
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      setGeneralErrors([]);
      return;
    }

    setFieldErrors({});
    setGeneralErrors([]);
    setSaving(true);

    const payload = {
      title: values.title.trim(),
      service: values.service.trim(),
      severity: values.severity,
      owner: values.owner.trim(),
      description: values.description.trim(),
    };
    if (isEditMode) {
      payload.status = values.status;
    }

    try {
      const res = isEditMode ? await updateIncident(id, payload) : await createIncident(payload);
      navigate(`/incidents/${res.data._id}`);
    } catch (err) {
      const parsed = parseApiError(err);
      setFieldErrors(parsed.fieldErrors);
      setGeneralErrors(parsed.generalErrors);
    } finally {
      setSaving(false);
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

  if (loadError) {
    return (
      <div className="page">
        <p className="state-message state-error">{loadError}</p>
      </div>
    );
  }

  return (
    <div className="page">
      <h1>{isEditMode ? 'Edit Incident' : 'New Incident'}</h1>
      <IncidentForm
        values={values}
        fieldErrors={fieldErrors}
        generalErrors={generalErrors}
        isEditMode={isEditMode}
        saving={saving}
        onChange={handleChange}
        onSubmit={handleSubmit}
      />
    </div>
  );
}

export default IncidentFormPage;
