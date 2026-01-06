// frontend/src/components/Dashboard.jsx
import { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/patients/stats/overview`);
      setStats(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load statistics');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  return (
    <div className="dashboard">
      <h2>Patient Portal Dashboard</h2>
      
      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <h3>Total Patients</h3>
            <p className="stat-value">{parseInt(stats.total_patients).toLocaleString()}</p>
          </div>

          <div className="stat-card">
            <h3>Average Age</h3>
            <p className="stat-value">{stats.avg_age} years</p>
          </div>

          <div className="stat-card">
            <h3>Average BMI</h3>
            <p className="stat-value">{stats.avg_bmi}</p>
          </div>

          <div className="stat-card alert">
            <h3>Heart Disease</h3>
            <p className="stat-value">{stats.heart_disease_percent}%</p>
          </div>

          <div className="stat-card alert">
            <h3>Diabetes</h3>
            <p className="stat-value">{stats.diabetes_percent}%</p>
          </div>

          <div className="stat-card alert">
            <h3>Stroke History</h3>
            <p className="stat-value">{stats.stroke_percent}%</p>
          </div>
        </div>
      )}

      <div className="dashboard-info">
        <h3>Welcome to the Patient Portal</h3>
        <p>This dashboard provides an overview of patient health statistics. Navigate to the Patients section to view and manage individual patient records.</p>
      </div>
    </div>
  );
}

export default Dashboard;