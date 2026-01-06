// frontend/src/components/PatientDetail.jsx
import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import PatientFiles from './PatientFiles';

const API_URL = 'http://localhost:5000/api';

function PatientDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPatient();
  }, [id]);

  const fetchPatient = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/patients/${id}`);
      setPatient(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load patient details');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this patient record?')) {
      try {
        await axios.delete(`${API_URL}/patients/${id}`);
        navigate('/patients');
      } catch (err) {
        alert('Failed to delete patient');
        console.error(err);
      }
    }
  };

  if (loading) {
    return <div className="loading">Loading patient details...</div>;
  }

  if (error || !patient) {
    return (
      <div className="error-container">
        <div className="error">{error || 'Patient not found'}</div>
        <Link to="/patients" className="btn btn-primary">Back to Patients</Link>
      </div>
    );
  }

  return (
    <div className="patient-detail">
      <div className="detail-header">
        <div>
          <h2>Patient #{patient.id}</h2>
          <p className="subtitle">Detailed patient information and medical history</p>
        </div>
        <div className="header-actions">
          <Link to="/patients" className="btn btn-secondary">Back to List</Link>
          <button onClick={handleDelete} className="btn btn-danger">Delete Patient</button>
        </div>
      </div>

      <div className="detail-grid">
        <div className="detail-section">
          <h3>Demographics</h3>
          <div className="info-grid">
            <div className="info-item">
              <label>Age</label>
              <span>{patient.age} years</span>
            </div>
            <div className="info-item">
              <label>Sex</label>
              <span>{patient.sex}</span>
            </div>
            <div className="info-item">
              <label>State</label>
              <span>{patient.state}</span>
            </div>
          </div>
        </div>

        <div className="detail-section">
          <h3>Health Overview</h3>
          <div className="info-grid">
            <div className="info-item">
              <label>General Health</label>
              <span className={`badge badge-${patient.general_health?.toLowerCase().replace(' ', '-')}`}>
                {patient.general_health}
              </span>
            </div>
            <div className="info-item">
              <label>BMI</label>
              <span>{patient.bmi ? parseFloat(patient.bmi).toFixed(1) : 'N/A'}</span>
            </div>
          </div>
        </div>

        <div className="detail-section">
          <h3>Medical Conditions</h3>
          <div className="conditions-grid">
            <div className={`condition-card ${patient.heart_disease ? 'active' : ''}`}>
              <span className="condition-icon">❤️</span>
              <span>Heart Disease</span>
              <span className="condition-status">{patient.heart_disease ? 'Yes' : 'No'}</span>
            </div>
            <div className={`condition-card ${patient.diabetes ? 'active' : ''}`}>
              <span className="condition-icon">🩸</span>
              <span>Diabetes</span>
              <span className="condition-status">{patient.diabetes ? 'Yes' : 'No'}</span>
            </div>
            <div className={`condition-card ${patient.stroke ? 'active' : ''}`}>
              <span className="condition-icon">🧠</span>
              <span>Stroke History</span>
              <span className="condition-status">{patient.stroke ? 'Yes' : 'No'}</span>
            </div>
            <div className={`condition-card ${patient.asthma ? 'active' : ''}`}>
              <span className="condition-icon">🫁</span>
              <span>Asthma</span>
              <span className="condition-status">{patient.asthma ? 'Yes' : 'No'}</span>
            </div>
          </div>
        </div>

        <div className="detail-section">
          <h3>Lifestyle Factors</h3>
          <div className="info-grid">
            <div className="info-item">
              <label>Smoking Status</label>
              <span>{patient.smoking_status || 'N/A'}</span>
            </div>
            <div className="info-item">
              <label>Alcohol Consumption</label>
              <span>{patient.alcohol_consumption || 'N/A'}</span>
            </div>
            <div className="info-item">
              <label>Vaccination Status</label>
              <span>{patient.vaccination_status || 'N/A'}</span>
            </div>
          </div>
        </div>

        <div className="detail-section">
          <h3>Record Information</h3>
          <div className="info-grid">
            <div className="info-item">
              <label>Record Created</label>
              <span>{new Date(patient.created_at).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        {/* Patient Files Section */}
        <div className="detail-section">
          <PatientFiles patientId={id} />
        </div>
      </div>
    </div>
  );
}

export default PatientDetail;