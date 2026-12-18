import { NavLink, Route, Routes } from 'react-router-dom';
import Dashboard from './pages/Dashboard.jsx';
import IncidentList from './pages/IncidentList.jsx';
import IncidentDetail from './pages/IncidentDetail.jsx';
import IncidentFormPage from './pages/IncidentFormPage.jsx';
import './App.css';

function App() {
  return (
    <>
      <nav className="navbar">
        <span className="navbar-brand">IncidentOps</span>
        <div className="navbar-links">
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
            Dashboard
          </NavLink>
          <NavLink to="/incidents" end className={({ isActive }) => (isActive ? 'active' : '')}>
            Incidents
          </NavLink>
          <NavLink to="/incidents/new" className={({ isActive }) => (isActive ? 'active' : '')}>
            New Incident
          </NavLink>
        </div>
      </nav>

      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/incidents" element={<IncidentList />} />
          <Route path="/incidents/new" element={<IncidentFormPage />} />
          <Route path="/incidents/:id/edit" element={<IncidentFormPage />} />
          <Route path="/incidents/:id" element={<IncidentDetail />} />
        </Routes>
      </main>
    </>
  );
}

export default App;