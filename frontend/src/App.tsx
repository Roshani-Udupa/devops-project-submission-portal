import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import CreateTeam from './pages/CreateTeam';
import ProjectDetails from './pages/ProjectDetails';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        
        {/* Dashboards */}
        <Route path="/student/dashboard" element={<h2>Student Dashboard</h2>} />
        <Route path="/guide/dashboard" element={<h2>Guide Dashboard</h2>} />
        <Route path="/reviewer/dashboard" element={<h2>Evaluator Dashboard</h2>} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/teamform" element={<CreateTeam />} />
        
        {/* Project Details */}
        <Route path="/projects/:projectId" element={<ProjectDetails />} />
      </Routes>
    </Router>

  );
}

export default App;
