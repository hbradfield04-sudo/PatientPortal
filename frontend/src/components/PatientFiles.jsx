// frontend/src/components/PatientFiles.jsx
import { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

function PatientFiles({ patientId }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [description, setDescription] = useState('');
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [pdfUrl, setPdfUrl] = useState(null);
  const [showPdfViewer, setShowPdfViewer] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [fileToDelete, setFileToDelete] = useState(null);

  useEffect(() => {
    fetchFiles();
  }, [patientId]);

  const fetchFiles = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/files/${patientId}/files`);
      setFiles(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load files');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('Please select a file');
      return;
    }

    try {
      setUploading(true);
      setError(null);
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('description', description);

      await axios.post(`${API_URL}/files/${patientId}/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setSelectedFile(null);
      setDescription('');
      document.getElementById('file-input').value = ''; // Reset file input
      fetchFiles();
      
      setSuccessMessage('File uploaded successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError('Failed to upload file');
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (fileId, originalName) => {
    try {
      const response = await axios.get(`${API_URL}/files/download/${fileId}`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', originalName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError('Failed to download file');
      console.error(err);
    }
  };

  const handleView = async (fileId, originalName, fileType) => {
    if (fileType?.includes('pdf')) {
      try {
        const response = await axios.get(`${API_URL}/files/download/${fileId}`, {
          responseType: 'blob'
        });
        const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
        setPdfUrl(url);
        setShowPdfViewer(true);
      } catch (err) {
        setError('Failed to load PDF');
        console.error(err);
      }
    } else {
      handleDownload(fileId, originalName);
    }
  };

  const handleDelete = async (fileId) => {
    setFileToDelete(fileId);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    try {
      await axios.delete(`${API_URL}/files/${fileToDelete}`);
      setSuccessMessage('File deleted successfully');
      setTimeout(() => setSuccessMessage(''), 3000);
      fetchFiles();
      setShowDeleteConfirm(false);
      setFileToDelete(null);
    } catch (err) {
      setError('Failed to delete file');
      console.error(err);
      setShowDeleteConfirm(false);
    }
  };

  const cancelDelete = () => {
    setShowDeleteConfirm(false);
    setFileToDelete(null);
  };

  const closePdfViewer = () => {
    setShowPdfViewer(false);
    if (pdfUrl) {
      window.URL.revokeObjectURL(pdfUrl);
      setPdfUrl(null);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const getFileIcon = (fileType) => {
    if (fileType?.includes('pdf')) return '📄';
    if (fileType?.includes('image')) return '🖼️';
    if (fileType?.includes('document') || fileType?.includes('word')) return '📝';
    return '📎';
  };

  if (loading) {
    return <div className="loading">Loading files...</div>;
  }

  return (
    <div className="patient-files">
      <h3>Patient Files</h3>

      {/* Success Message */}
      {successMessage && (
        <div className="success-toast">
          <span className="success-icon">✓</span>
          {successMessage}
        </div>
      )}

      {/* Upload Form */}
      <form onSubmit={handleUpload} className="upload-form">
        <div className="upload-section">
          <label htmlFor="file-input" className="custom-file-upload">
            <span className="upload-icon">📎</span>
            <span>{selectedFile ? selectedFile.name : 'Choose File'}</span>
          </label>
          <input
            id="file-input"
            type="file"
            onChange={handleFileSelect}
            accept=".jpg,.jpeg,.png,.pdf,.doc,.docx,.txt"
            className="file-input-hidden"
          />
          <input
            type="text"
            placeholder="Add description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="description-input"
          />
          <button 
            type="submit" 
            className="btn btn-primary upload-btn"
            disabled={uploading || !selectedFile}
          >
            {uploading ? (
              <>
                <span className="spinner"></span>
                Uploading...
              </>
            ) : (
              <>
                <span>⬆</span>
                Upload
              </>
            )}
          </button>
        </div>
        {selectedFile && (
          <div className="selected-file">
            <span className="file-badge">Selected:</span> {selectedFile.name} ({formatFileSize(selectedFile.size)})
          </div>
        )}
      </form>

      {/* Error Message */}
      {error && (
        <div className="error-message">
          <span className="error-icon">⚠</span>
          {error}
        </div>
      )}
      
      {/* Files List */}
      {files.length === 0 ? (
        <div className="no-files">
          <div className="no-files-icon">📁</div>
          <div>No files uploaded yet</div>
          <div className="no-files-hint">Upload medical records, lab results, or other documents</div>
        </div>
      ) : (
        <div className="files-list">
          {files.map((file) => (
            <div key={file.id} className="file-item">
              <div className="file-icon">{getFileIcon(file.file_type)}</div>
              <div className="file-info">
                <div className="file-name">{file.original_name}</div>
                <div className="file-meta">
                  {formatFileSize(file.file_size)} • {new Date(file.uploaded_at).toLocaleDateString()}
                </div>
                {file.description && (
                  <div className="file-description">{file.description}</div>
                )}
              </div>
              <div className="file-actions">
                {file.file_type?.includes('pdf') && (
                  <button
                    onClick={() => handleView(file.id, file.original_name, file.file_type)}
                    className="btn btn-sm btn-primary"
                    title="View PDF"
                  >
                    👁 View
                  </button>
                )}
                <button
                  onClick={() => handleDownload(file.id, file.original_name)}
                  className="btn btn-sm btn-secondary"
                  title="Download file"
                >
                  ⬇ Download
                </button>
                <button
                  onClick={() => handleDelete(file.id)}
                  className="btn btn-sm btn-danger"
                  title="Delete file"
                >
                  🗑 Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* PDF Viewer Modal */}
      {showPdfViewer && pdfUrl && (
        <div className="modal-overlay" onClick={closePdfViewer}>
          <div className="modal-content pdf-viewer" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>PDF Viewer</h3>
              <button onClick={closePdfViewer} className="close-btn">✕</button>
            </div>
            <iframe 
              src={pdfUrl} 
              className="pdf-frame"
              title="PDF Viewer"
            />
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="modal-overlay" onClick={cancelDelete}>
          <div className="modal-content delete-confirm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="delete-confirm-content">
              <div className="delete-icon">🗑️</div>
              <h3>Delete File?</h3>
              <p>Are you sure you want to delete this file? This action cannot be undone.</p>
              <div className="delete-confirm-actions">
                <button onClick={cancelDelete} className="btn btn-secondary">
                  Cancel
                </button>
                <button onClick={confirmDelete} className="btn btn-danger">
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PatientFiles;