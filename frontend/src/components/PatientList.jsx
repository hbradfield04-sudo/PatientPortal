// frontend/src/components/PatientList.jsx
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

function PatientList() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    state: '',
    general_health: '',
  });

  useEffect(() => {
    fetchPatients();
  }, [currentPage, filters]);

  const fetchPatients = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        limit: 20,
        ...filters,
      };
      
      const response = await axios.get(`${API_URL}/patients`, { params });
      setPatients(response.data.patients);
      setPagination(response.data.pagination);
      setError(null);
    } catch (err) {
      setError('Failed to load patients');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setFilters({ ...filters, search: searchTerm });
    setCurrentPage(1);
  };

  const handleFilterChange = (key, value) => {
    setFilters({ ...filters, [key]: value });
    setCurrentPage(1);
  };

  const getHealthBadgeClass = (health) => {
    const healthMap = {
      'Excellent': 'badge-excellent',
      'Very Good': 'badge-very-good',
      'Good': 'badge-good',
      'Fair': 'badge-fair',
      'Poor': 'badge-poor',
    };
    return healthMap[health] || 'badge-default';
  };

  if (loading && patients.length === 0) {
    return <div className="loading">Loading patients...</div>;
  }

  return (
    <div className="patient-list">
      <div className="list-header">
        <h2>Patient Records</h2>
        <p className="subtitle">Browse and search patient information</p>
      </div>

      <div className="filters-section">
        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            placeholder="Search by ID or State..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <button type="submit" className="btn btn-primary">Search</button>
        </form>

        <div className="filter-controls">
          <select
            value={filters.general_health}
            onChange={(e) => handleFilterChange('general_health', e.target.value)}
            className="filter-select"
          >
            <option value="">All Health Levels</option>
            <option value="Excellent">Excellent</option>
            <option value="Very Good">Very Good</option>
            <option value="Good">Good</option>
            <option value="Fair">Fair</option>
            <option value="Poor">Poor</option>
          </select>

          {filters.general_health || filters.state || filters.search ? (
            <button
              onClick={() => {
                setFilters({ state: '', general_health: '' });
                setSearchTerm('');
                setCurrentPage(1);
              }}
              className="btn btn-secondary"
            >
              Clear Filters
            </button>
          ) : null}
        </div>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="table-container">
        <table className="patient-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Age</th>
              <th>Sex</th>
              <th>State</th>
              <th>General Health</th>
              <th>BMI</th>
              <th>Conditions</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {patients.map((patient) => (
              <tr key={patient.id}>
                <td>{patient.id}</td>
                <td>{patient.age}</td>
                <td>{patient.sex}</td>
                <td>{patient.state}</td>
                <td>
                  <span className={`badge ${getHealthBadgeClass(patient.general_health)}`}>
                    {patient.general_health}
                  </span>
                </td>
                <td>{patient.bmi ? parseFloat(patient.bmi).toFixed(1) : 'N/A'}</td>
                <td>
                  <div className="conditions">
                    {patient.heart_disease && <span className="condition-tag">Heart Disease</span>}
                    {patient.diabetes && <span className="condition-tag">Diabetes</span>}
                    {patient.stroke && <span className="condition-tag">Stroke</span>}
                    {patient.asthma && <span className="condition-tag">Asthma</span>}
                  </div>
                </td>
                <td>
                  <Link to={`/patients/${patient.id}`} className="btn btn-sm">
                    View Details
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pagination.pages > 1 && (
        <div className="pagination">
          <button
            onClick={() => setCurrentPage(currentPage - 1)}
            disabled={currentPage === 1}
            className="btn btn-secondary"
          >
            Previous
          </button>
          <span className="page-info">
            Page {pagination.page} of {pagination.pages} ({pagination.total} total patients)
          </span>
          <button
            onClick={() => setCurrentPage(currentPage + 1)}
            disabled={currentPage === pagination.pages}
            className="btn btn-secondary"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default PatientList;