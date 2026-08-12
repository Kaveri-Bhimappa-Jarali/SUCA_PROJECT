import { useState, useEffect } from 'react';
import Navbar from '../../../student/components/Navbar';
import { useNavigate } from 'react-router-dom';
import { FaUserPlus, FaUpload, FaFileCsv, FaFilePdf } from 'react-icons/fa';
import axios from 'axios';
import { auth } from "../../../firebase/firebase";

const globalStyles = `
/* Base Layout */
* { box-sizing: border-box; }
html, body { background-color: white !important; margin: 0; padding: 0; min-height: 100vh; }

.upload-data-section {
  padding: 2rem 2.5rem 3rem;
  max-width: 1400px;
  margin: 0 auto;
  width: 100%;
  background: white;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  min-height: calc(100vh - 80px);
}

/* Welcome Section */
.welcome-section { 
  margin-top: 4rem; 
  margin-bottom: 2.5rem; 
  animation: fadeInUp 0.6s ease-out; 
  text-align: center; 
}
@keyframes fadeInUp { 
  from {opacity:0; transform:translateY(20px);} 
  to {opacity:1; transform:translateY(0);} 
}
.welcome-title {
  margin: 0 0 8px; 
  font-size: 2.25rem; 
  font-weight: 700; 
  letter-spacing: -0.025em; 
  color: #102a43;
  background: linear-gradient(135deg, #102a43, #3b82f6);
  background-clip: text; 
  -webkit-background-clip: text; 
  -webkit-text-fill-color: transparent;
}
.welcome-subtitle { 
  margin: 0; 
  color: #627d98; 
  font-size: 1rem; 
  font-weight: 400; 
  line-height: 1.6; 
}

/* Card Container with Spacing */
.cards-container {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  margin-bottom: 2rem;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
}

/* Card */
.card { 
  background: white; 
  border-radius: 12px; 
  padding: 1.5rem; 
  box-shadow: 0 2px 8px rgba(0,0,0,0.08); 
  border: 1px solid #e1e8f7; 
  transition: all 0.3s ease; 
  position: relative; 
  overflow: hidden; 
}
.card:hover { 
  transform: translateY(-3px); 
  box-shadow: 0 6px 16px rgba(0,0,0,0.12); 
  border-color: #3b82f6; 
}
.card::before {
  content: ''; 
  position: absolute; 
  top: 0; 
  left: 0; 
  right: 0; 
  height: 5px;
  background: linear-gradient(90deg, #3b82f6, #8b5cf6, #ec4899); 
  background-size: 200% 100%;
  transform: scaleX(0); 
  transform-origin: left; 
  transition: transform 0.3s ease; 
  animation: gradient 3s ease infinite;
}
.card:hover::before { 
  transform: scaleX(1); 
}
@keyframes gradient { 
  0%{background-position:0% 50%} 
  50%{background-position:100% 50%} 
  100%{background-position:0% 50%} 
}
@keyframes fadeInCard {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Section Title */
.section-title { 
  margin: 0 0 1.5rem; 
  font-size: 1.5rem; 
  font-weight: 700; 
  color: #343a40; 
  border-bottom: 2px solid #e9ecef; 
  padding-bottom: 0.75rem; 
  position: relative; 
  display: flex; 
  align-items: center; 
  gap: 0.5rem; 
}
.section-title::after { 
  content: ''; 
  position: absolute; 
  bottom: -2px; 
  left: 0; 
  width: 60px; 
  height: 2px; 
  background: linear-gradient(90deg, #4263eb, #3b5bdb); 
}

/* Buttons */
.upload-data-btn {
  padding: 12px 20px;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s ease;
  font-weight: 600;
}

.upload-data-btn.primary {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.upload-data-btn.primary:hover {
  background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.2);
  transform: translateY(-2px);
}

.upload-data-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none !important;
}

.upload-data-btn:disabled:hover {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

/* Add Student Button */
.add-student-btn {
  position: fixed;
  top: 70px;
  right: 24px;
  z-index: 1000;
  padding: 12px 20px;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s ease;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  font-weight: 600;
}
.add-student-btn:hover { 
  background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); 
  box-shadow: 0 6px 20px rgba(0,0,0,0.2); 
  transform: translateY(-2px); 
}

/* Form Elements */
.upload-data-label {
  display: block;
  font-size: 0.95rem;
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.5rem;
}

.upload-data-select,
.upload-data-file-input {
  padding: 10px 16px;
  border: 1px solid #e1e8f7;
  border-radius: 8px;
  font-size: 1rem;
  width: 100%;
  transition: all 0.3s ease;
  background: white;
  color: #475569;
}

.upload-data-select:focus,
.upload-data-file-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

/* Form Group */
.form-group {
  margin-bottom: 1.5rem;
}

/* Preview Table */
.upload-data-preview-table {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border: 1px solid #e1e8f7;
  margin-bottom: 1.5rem;
  overflow: hidden;
}

.upload-data-preview-table table {
  width: 100%;
  border-collapse: collapse;
}

.upload-data-preview-table td {
  padding: 0.75rem;
  text-align: left;
  font-size: 0.9rem;
  color: #475569;
  border-bottom: 1px solid #e9ecef;
}

.upload-data-preview-table tr:last-child td {
  border-bottom: none;
}

/* PDF Preview */
.upload-data-pdf-preview {
  font-size: 0.95rem;
  color: #475569;
  margin-bottom: 1.5rem;
  padding: 1rem;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e1e8f7;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

/* Message */
.upload-data-message {
  font-size: 0.95rem;
  margin-top: 1rem;
  text-align: center;
  padding: 1rem;
  border-radius: 8px;
}

.upload-data-message.success {
  background: #dcfce7;
  color: #166534;
  border: 1px solid #bbf7d0;
}

.upload-data-message.error {
  background: #fee2e2;
  color: #dc2626;
  border: 1px solid #fecaca;
}

.upload-data-message.info {
  background: #dbeafe;
  color: #1e40af;
  border: 1px solid #bfdbfe;
}

/* Loading State */
.upload-data-loading {
  padding: 2rem;
  text-align: center;
  color: #627d98;
  font-size: 1rem;
  font-weight: 500;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #e1e8f7;
  border-top: 3px solid #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* Card Entrance Animations */
.card {
  animation: fadeInCard 0.6s ease-out backwards;
}

.card:nth-child(1) { animation-delay: 0.1s; }

/* Focus Styles for Accessibility */
.upload-data-btn:focus-visible,
.upload-data-select:focus-visible,
.upload-data-file-input:focus-visible {
  outline: 3px solid #3b82f6;
  outline-offset: 3px;
}

/* Responsive Design */
@media (max-width: 768px) {
  .upload-data-section {
    padding: 1.5rem;
  }
  
  .welcome-section {
    margin-top: 4rem;
  }
  
  .welcome-title {
    font-size: 1.875rem;
  }
  
  .welcome-subtitle {
    font-size: 0.95rem;
  }
  
  .cards-container {
    gap: 1rem;
    max-width: 100%;
  }
  
  .card {
    padding: 1rem;
  }
  
  .upload-data-preview-table td {
    padding: 0.5rem;
    font-size: 0.85rem;
  }
  
  .add-student-btn {
    position: relative;
    top: auto;
    right: auto;
    margin-bottom: 1rem;
    width: 100%;
    justify-content: center;
  }
}

@media (max-width: 480px) {
  .upload-data-section {
    padding: 1rem;
  }
  
  .welcome-section {
    margin-top: 4rem;
  }
  
  .welcome-title {
    font-size: 1.625rem;
  }
  
  .welcome-subtitle {
    font-size: 0.9rem;
  }
  
  .cards-container {
    gap: 0.75rem;
  }
  
  .upload-data-btn,
  .upload-data-select,
  .upload-data-file-input {
    padding: 8px 12px;
    font-size: 0.9rem;
  }
  
  .section-title {
    font-size: 1.1rem;
  }
  
  .upload-data-preview-table td {
    font-size: 0.8rem;
  }
  
  .upload-data-pdf-preview,
  .upload-data-message {
    font-size: 0.9rem;
  }
}

/* Scrollbar Styling */
.upload-data-section::-webkit-scrollbar {
  width: 10px;
}

.upload-data-section::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 10px;
}

.upload-data-section::-webkit-scrollbar-thumb {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  border-radius: 10px;
  transition: background 0.3s ease;
}

.upload-data-section::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(135deg, #2563eb, #1e40af);
}

/* Print Styles */
@media print {
  .add-student-btn {
    display: none;
  }
  
  .card {
    box-shadow: none;
    border: 1px solid #e5e7eb;
    break-inside: avoid;
  }
  
  .card::before {
    display: none;
  }
}
`;

export default function UploadData() {
  const [file, setFile] = useState(null);
  const [uploadType, setUploadType] = useState('marks');
  const [csvPreview, setCsvPreview] = useState([]);
  const [pdfPreview, setPdfPreview] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const styleElement = document.createElement('style');
    styleElement.innerHTML = globalStyles;
    document.head.appendChild(styleElement);
    
    return () => {
      document.head.removeChild(styleElement);
    };
  }, []);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    setFile(selected);
    setMessage('');
    setCsvPreview([]);
    setPdfPreview('');

    if (!selected) return;

    if (uploadType !== "syllabus" && selected.type === "text/csv") {
      const reader = new FileReader();
      reader.onload = (evt) => {
        const lines = evt.target.result.split('\n').slice(0, 5);
        setCsvPreview(lines.map(l => l.split(',')));
      };
      reader.readAsText(selected);
    } else if (uploadType === "syllabus" && selected.type === "application/pdf") {
      setPdfPreview(`PDF selected: ${selected.name}`);
    } else {
      setMessage("Please upload a valid file (CSV or PDF).");
      setFile(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return setMessage("No file selected");
    setLoading(true);
    setMessage('');

    try {
      const token = await auth.currentUser.getIdToken();
      const formData = new FormData();
      formData.append('file', file);

      const res = await axios.post(
        `http://localhost:8000/api/teacher/upload-file/${uploadType}`,
        formData,
        {
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' },
        }
      );

      setMessage(`Uploaded ${res.data.uploaded_count || 0} records successfully!`);
      setCsvPreview([]);
      setPdfPreview('');
      setFile(null);
      document.querySelector('input[type="file"]').value = '';
    } catch (err) {
      console.error(err);
      setMessage("Upload failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const getMessageType = () => {
    if (message.includes('successfully')) return 'success';
    if (message.includes('failed') || message.includes('invalid')) return 'error';
    return 'info';
  };

  return (
    <>
      <Navbar />
      
      <button
        className="add-student-btn"
        onClick={() => navigate('/signup')}
      >
        <FaUserPlus />
        Add Student
      </button>

      <div className="upload-data-section">
        <div className="welcome-section">
          <h1 className="welcome-title">Upload Data</h1>
          <p className="welcome-subtitle">
            Upload CSV files for marks or attendance, or PDF files for syllabus.
          </p>
        </div>

        <div className="cards-container">
          <div className="card">
            <h4 className="section-title">
              <FaUpload className="empty-icon" />
              File Upload
            </h4>
            
            <div className="form-group">
              <label className="upload-data-label">Select Upload Type:</label>
              <select
                className="upload-data-select"
                value={uploadType}
                onChange={e => setUploadType(e.target.value)}
              >
                <option value="marks">Marks</option>
                <option value="attendance">Attendance</option>
                <option value="syllabus">Syllabus</option>
              </select>
            </div>

            <div className="form-group">
              <label className="upload-data-label">
                Select {uploadType === "syllabus" ? "PDF File" : "CSV File"}:
              </label>
              <input
                type="file"
                accept={uploadType === "syllabus" ? ".pdf" : ".csv"}
                onChange={handleFileChange}
                className="upload-data-file-input"
              />
            </div>

            {csvPreview.length > 0 && (
              <div className="upload-data-preview-table">
                <table>
                  <tbody>
                    {csvPreview.map((row, i) => (
                      <tr key={i}>
                        {row.map((c, j) => (
                          <td key={j}>{c}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {pdfPreview && (
              <div className="upload-data-pdf-preview">
                <FaFilePdf color="#dc2626" />
                {pdfPreview}
              </div>
            )}

            <button
              className="upload-data-btn primary"
              onClick={handleUpload}
              disabled={loading || !file}
              style={{ width: '100%', justifyContent: 'center' }}
            >
              {loading ? (
                <>
                  <div className="loading-spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} />
                  Uploading...
                </>
              ) : uploadType === "syllabus" ? (
                <>
                  <FaFilePdf />
                  Upload PDF
                </>
              ) : (
                <>
                  <FaFileCsv />
                  Upload CSV
                </>
              )}
            </button>

            {message && (
              <div className={`upload-data-message ${getMessageType()}`}>
                {message}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}