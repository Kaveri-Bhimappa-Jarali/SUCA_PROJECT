import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar2";
import Sidebar from "../components/Sidebar2";
import { BookOpen, FileText, Settings, PlusCircle } from "lucide-react";

const SUBJECTS = {
  Mathematics: ["Algebra", "Trigonometry", "Calculus", "Probability"],
  Physics: ["Kinematics", "Dynamics", "Optics", "Electromagnetism"],
  Chemistry: ["Atomic Structure", "Thermodynamics", "Organic Basics"],
  "Computer Science": ["Data Structures", "Algorithms", "DBMS", "Operating Systems"],
  English: ["Grammar", "Comprehension", "Vocabulary"],
};

const DIFFICULTIES = ["Easy", "Medium", "Hard"];

export default function AdminGenerateTest() {
  const navigate = useNavigate();

  const [subject, setSubject] = useState("Mathematics");
  const topics = useMemo(() => SUBJECTS[subject] || [], [subject]);
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState("Easy");
  const [numQuestions, setNumQuestions] = useState(10);
  const [message, setMessage] = useState("");

  useEffect(() => {
    setTopic((prev) => (topics.includes(prev) ? prev : topics[0] || ""));
  }, [topics]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setMessage(
      `✅ Test created successfully!\nSubject: ${subject}\nTopic: ${topic}\nDifficulty: ${difficulty}\nQuestions: ${numQuestions}`
    );
  };

  return (
    <div className="dashboard-container">
      <Sidebar />
      <div className="dashboard-main">
        <Navbar />
        
        <div className="admin-dashboard">
          {/* Welcome Section */}
          <div className="welcome-section">
            <h1 className="welcome-title">Generate Test</h1>
            <p className="welcome-subtitle">
              Choose subject, topic, and difficulty to create a test.
            </p>
          </div>

          {/* Test Generation Form */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                <FileText className="card-title-icon" size={20} />
                Test Configuration
              </h2>
            </div>

            <form onSubmit={handleSubmit} className="form-grid">
              {/* Subject */}
              <div className="form-group">
                <label htmlFor="subject" className="form-label">
                  <BookOpen size={16} className="label-icon" />
                  Subject
                </label>
                <select
                  id="subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="form-select"
                >
                  {Object.keys(SUBJECTS).map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              {/* Topic */}
              <div className="form-group">
                <label htmlFor="topic" className="form-label">
                  <BookOpen size={16} className="label-icon" />
                  Topic
                </label>
                <select
                  id="topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="form-select"
                >
                  {(topics.length ? topics : ["Select subject first"]).map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              {/* Difficulty */}
              <div className="form-group">
                <label htmlFor="difficulty" className="form-label">
                  <Settings size={16} className="label-icon" />
                  Difficulty
                </label>
                <select
                  id="difficulty"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="form-select"
                >
                  {DIFFICULTIES.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              {/* Number of Questions */}
              <div className="form-group">
                <label htmlFor="numQuestions" className="form-label">
                  <PlusCircle size={16} className="label-icon" />
                  Number of Questions
                </label>
                <input
                  id="numQuestions"
                  type="number"
                  inputMode="numeric"
                  min={5}
                  max={50}
                  value={numQuestions}
                  onChange={(e) => setNumQuestions(parseInt(e.target.value || 10, 10))}
                  className="form-input"
                />
              </div>

              {/* Submit Button */}
              <div className="form-submit">
                <button type="submit" className="dashboard-btn primary">
                  <FileText className="btn-icon" size={16} />
                  Create Test
                </button>
              </div>
            </form>

            {/* Success Message */}
            {message && (
              <div className="success-message">
                <div className="success-icon">
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                </div>
                <span>{message}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        /* Base Layout */
        * { 
          margin: 0;
          padding: 0;
          box-sizing: border-box; 
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }

        html, body, #root {
          height: 100%;
          width: 100%;
          background-color: #ffffff;
          color: #334e68;
        }

        /* Dashboard Container */
        .dashboard-container {
          display: flex;
          min-height: 100vh;
          background: white;
        }

        .dashboard-main {
          flex: 1;
          margin-left: 250px;
          display: flex;
          flex-direction: column;
        }

        .admin-dashboard {
          padding: 2rem 2.5rem 3rem;
          max-width: 1400px;
          margin: 0 auto;
          width: 100%;
          background: white;
          min-height: calc(100vh - 80px);
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        /* Welcome Section */
        .welcome-section { 
          margin-top: 4rem; 
          margin-bottom: 1rem; 
          animation: fadeInUp 0.6s ease-out; 
          text-align: center; 
        }

        @keyframes fadeInUp { 
          from {
            opacity: 0; 
            transform: translateY(20px);
          } 
          to {
            opacity: 1; 
            transform: translateY(0);
          } 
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

        .card-header { 
          display: flex; 
          align-items: center; 
          margin-bottom: 1.5rem; 
        }

        .card-title {
          margin: 0; 
          font-size: 1.5rem; 
          font-weight: 700; 
          color: #343a40; 
          border-bottom: 2px solid #e9ecef; 
          padding-bottom: 0.75rem; 
          position: relative; 
          width: 100%; 
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .card-title::after { 
          content: ''; 
          position: absolute; 
          bottom: -2px; 
          left: 0; 
          width: 60px; 
          height: 2px; 
          background: linear-gradient(90deg, #4263eb, #3b5bdb); 
        }

        .card-title-icon {
          color: #3b82f6;
        }

        /* Form Grid */
        .form-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .form-label {
          font-weight: 600;
          color: #334e68;
          font-size: 0.95rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .label-icon {
          color: #3b82f6;
        }

        /* Form Inputs */
        .form-input,
        .form-select {
          padding: 0.875rem 1.25rem;
          border-radius: 12px;
          border: 2px solid #e1e8f7;
          background: #ffffff;
          font-size: 1rem;
          color: #334e68;
          transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
          width: 100%;
        }

        .form-input:focus,
        .form-select:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 4px 16px rgba(59, 130, 246, 0.2);
          transform: translateY(-2px);
        }

        .form-input:disabled {
          background: #f1f5f9;
          cursor: not-allowed;
          opacity: 0.7;
        }

        .form-select:disabled {
          background: #f1f5f9;
          cursor: not-allowed;
          opacity: 0.7;
        }

        /* Number input specific styles */
        .form-input[type="number"] {
          appearance: textfield;
        }

        .form-input[type="number"]::-webkit-outer-spin-button,
        .form-input[type="number"]::-webkit-inner-spin-button {
          appearance: none;
          margin: 0;
        }

        /* Form Submit */
        .form-submit {
          grid-column: 1 / -1;
          display: flex;
          justify-content: flex-end;
          margin-top: 1rem;
        }

        /* Buttons */
        .dashboard-btn {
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
          text-decoration: none;
        }

        .dashboard-btn.primary {
          background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
          color: white;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        .dashboard-btn.primary:hover {
          background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%);
          box-shadow: 0 6px 20px rgba(0, 0, 0, 0.2);
          transform: translateY(-2px);
        }

        .dashboard-btn.secondary {
          background: white;
          color: #3b82f6;
          border: 2px solid #3b82f6;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        .dashboard-btn.secondary:hover {
          background: #3b82f6;
          color: white;
          box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
          transform: translateY(-2px);
        }

        .btn-icon {
          flex-shrink: 0;
        }

        /* Success Message */
        .success-message {
          background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%);
          border-left: 5px solid #10b981;
          padding: 1.5rem 2rem;
          border-radius: 12px;
          margin-top: 1rem;
          font-size: 1rem;
          color: #047857;
          font-weight: 600;
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.2);
          display: flex;
          align-items: center;
          gap: 1rem;
          animation: slideInRight 0.5s ease-out;
          white-space: pre-line;
        }

        @keyframes slideInRight {
          from {
            opacity: 0;
            transform: translateX(30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .success-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          background: linear-gradient(135deg, #10b981, #059669);
          border-radius: 50%;
          color: white;
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
          flex-shrink: 0;
        }

        /* Responsive Design */
        @media (max-width: 1024px) {
          .dashboard-main {
            margin-left: 70px;
          }
          
          .form-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 768px) {
          .admin-dashboard {
            padding: 1.5rem;
            gap: 1rem;
          }
          
          .dashboard-main {
            margin-left: 0;
            margin-bottom: 60px;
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
          
          .card {
            padding: 1rem;
          }
          
          .card-title {
            font-size: 1.375rem;
          }
          
          .form-grid {
            gap: 1rem;
          }
          
          .form-submit {
            justify-content: center;
          }
          
          .dashboard-btn {
            width: 100%;
            justify-content: center;
          }
          
          .success-message {
            padding: 1.25rem 1.5rem;
            font-size: 0.95rem;
          }
        }

        @media (max-width: 480px) {
          .admin-dashboard {
            padding: 1rem;
          }
          
          .welcome-title {
            font-size: 1.625rem;
          }
          
          .welcome-subtitle {
            font-size: 0.9rem;
          }
          
          .card-title {
            font-size: 1.25rem;
          }
          
          .success-message {
            padding: 1rem 1.25rem;
            font-size: 0.9rem;
          }
          
          .success-icon {
            width: 32px;
            height: 32px;
          }
        }

        /* Focus Styles for Accessibility */
        .form-input:focus-visible,
        .form-select:focus-visible,
        .dashboard-btn:focus-visible {
          outline: 3px solid #3b82f6;
          outline-offset: 2px;
        }
      `}</style>
    </div>
  );
}