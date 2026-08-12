import React from 'react';
import Navbar from "../components/Navbar";
import Sidebar from '../components/Sidebar';
import '../styles/UpcomingTest.css';

// Icon imports - using lucide-react
import { 
  Calendar, 
  Clock, 
  AlertCircle,
  CheckCircle2,
  ExternalLink
} from "lucide-react";

const upcomingTests = [
  {
    subject: "AI-ML",
    title: "Unit 2 Test - Supervised Learning",
    date: "2025-07-21",
    time: "10:00 AM",
    status: "Pending",
    materialUrl: "https://www.geeksforgeeks.org/artificial-intelligence/aiml-introduction/"
  },
  {
    subject: "Java",
    title: "Midterm OOP Concepts",
    date: "2025-07-25",
    time: "11:30 AM",
    status: "Scheduled",
    materialUrl: "https://www.geeksforgeeks.org/java/java/"
  },
  {
    subject: "DBMS",
    title: "Normalization & Transactions",
    date: "2025-07-28",
    time: "9:00 AM",
    status: "Pending",
    materialUrl: "https://www.geeksforgeeks.org/dbms/dbms/"
  }
];

const UpcomingTestPage = () => {
  const handleViewMaterials = (url) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="dashboard-container">
      <Sidebar />
      <div className="dashboard-main">
        <Navbar />
        
        <div className="student-dashboard">
          {/* Welcome Section */}
          <div className="welcome-section">
            <h1 className="welcome-title">Upcoming Tests</h1>
            <p className="welcome-subtitle">Here are your upcoming subject-based tests. Make sure to prepare!</p>
          </div>

          {/* Test Cards Grid */}
          <div className="upcoming-tests-grid">
            {upcomingTests.length === 0 ? (
              <div className="empty-state">
                <Calendar size={48} className="empty-icon" />
                <p>No upcoming tests found. Check back later!</p>
              </div>
            ) : (
              upcomingTests.map((test, index) => (
                <div key={index} className="upcoming-test-card">
                  <div className="card-header">
                    <div className="card-title-section">
                      <div className="card-subject">{test.subject}</div>
                      <div className="card-topic">{test.title}</div>
                    </div>
                    <span className={`status-badge ${test.status.toLowerCase()}`}>
                      {test.status === 'Pending' && (
                        <AlertCircle size={14} className="status-icon" />
                      )}
                      {test.status === 'Scheduled' && (
                        <CheckCircle2 size={14} className="status-icon" />
                      )}
                      {test.status}
                    </span>
                  </div>
                  
                  <div className="test-details">
                    <div className="detail-item">
                      <Calendar size={16} className="detail-icon" />
                      <span>{test.date}</span>
                    </div>
                    <div className="detail-item">
                      <Clock size={16} className="detail-icon" />
                      <span>{test.time}</span>
                    </div>
                  </div>
                  
                  <button 
                    className="dashboard-btn primary materials-btn" 
                    onClick={() => handleViewMaterials(test.materialUrl)}
                  >
                    <ExternalLink size={18} className="btn-icon" />
                    View Study Materials
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UpcomingTestPage;