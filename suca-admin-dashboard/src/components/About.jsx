'use client';
import { useLocation, useNavigate } from 'react-router-dom';

export default function About() {
  const navigate = useNavigate();
  const location = useLocation();

  // Determine where the user came from based on the current path or referrer
  const getBackDestination = () => {
    const isFromStudentDashboard =
      location.pathname.includes('/student') ||
      document.referrer.includes('/student');
    const isFromLandingPage =
      location.pathname === '/about' && !document.referrer.includes('/student');

    if (isFromStudentDashboard) {
      return '/student/dashboard';
    } else {
      return '/';
    }
  };

  const handleBack = () => {
    const destination = getBackDestination();
    navigate(destination);
  };

  const backDestination = getBackDestination();
  const isFromStudent = backDestination.includes('/student');

  return (
    <div className="about-container">
      {/* Hero Section */}
      <div className="about-hero">
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h1 className="hero-title">
            About SUCA
          </h1>
          <p className="hero-subtitle">
            Discover how our AI-powered system transforms student performance analysis
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="about-content">
        {isFromStudent && (
          <div className="viewing-notice">
            Viewing from Student Dashboard
          </div>
        )}

        <section className="content-section">
          <p className="intro-text">
            <strong>SUCA (Student Understanding & Curriculum Analysis)</strong> is an AI-powered student performance analysis system that empowers schools and universities with data-driven insights. It enables teachers, students, and administrators to collaborate and improve academic outcomes through intelligent analytics and personalized recommendations.
          </p>

          <h2 className="section-title">
            Our Mission
          </h2>
          <p className="section-text">
            SUCA's mission is to bridge the gap between academic performance and personalized learning. By analyzing syllabus data, test scores, and behavioral insights, SUCA identifies weak areas and suggests strategies to boost student success.
          </p>

          <h2 className="section-title">
            Key Features
          </h2>
          <ul className="features-grid">
            {[
              'Admin Dashboard: Manage accounts, system health, and usage monitoring.',
              'Teacher Dashboard: Upload performance data and generate AI-powered tests.',
              'Student Dashboard: Take tests, track performance, and receive recommendations.',
              'AI Analysis: Automatic grading, topic-wise strength & weakness detection, and recommendations.',
              'Risk Detection: Helps teachers identify struggling students early.'
            ].map((item, index) => (
              <li
                key={index}
                className="feature-card"
              >
                <span className="feature-text">{item}</span>
              </li>
            ))}
          </ul>

          <h2 className="section-title">
            Why Choose SUCA?
          </h2>
          <p className="section-text">
            Unlike traditional evaluation methods, SUCA leverages AI, machine learning, and NLP to generate smarter tests and provide personalized feedback. It ensures continuous improvement in learning outcomes through a dynamic recommendation engine.
          </p>

          <div className="cta-box">
            <strong>Get Started:</strong> Whether you're a student looking to improve your performance or an educator seeking better insights, SUCA provides the tools you need for academic success.
          </div>
        </section>

        {/* Bottom Back Button */}
        <div className="back-button-container">
          <button
            onClick={handleBack}
            className="back-button"
          >
            ⬅ {isFromStudent ? 'Back to Dashboard' : 'Back to Home'}
          </button>
        </div>
      </div>

      <style>{`
        .about-container {
          min-height: 100vh;
          background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 50%, #f1f5f9 100%);
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }

        /* Hero Section */
        .about-hero {
          width: 100%;
          height: 300px;
          background-image: url('https://png.pngtree.com/thumb_back/fh260/background/20230616/pngtree-online-education-during-quarantine-3d-render-of-learning-concept-image_3603754.jpg');
          background-size: cover;
          background-position: center;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0 1rem;
          position: relative;
        }

        @media (min-width: 640px) {
          .about-hero {
            height: 400px;
          }
        }

        @media (min-width: 768px) {
          .about-hero {
            height: 450px;
          }
        }

        .hero-overlay {
          position: absolute;
          inset: 0;
          background: rgba(0, 0, 0, 0.4);
        }

        .hero-content {
          position: relative;
          z-index: 10;
          background: rgba(0, 0, 0, 0.6);
          color: white;
          padding: 1.5rem;
          border-radius: 0.5rem;
          max-width: 32rem;
          width: 100%;
          text-align: center;
          opacity: 0.9;
          transition: all 0.3s ease;
        }

        .hero-content:hover {
          opacity: 1;
          transform: scale(1.02);
        }

        .hero-title {
          font-size: 2rem;
          font-weight: 700;
          margin-bottom: 0.75rem;
          background: linear-gradient(135deg, #93c5fd, #c4b5fd);
          background-clip: text;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        @media (min-width: 640px) {
          .hero-title {
            font-size: 2.25rem;
          }
        }

        .hero-subtitle {
          font-size: 1rem;
          color: #dbeafe;
        }

        @media (min-width: 640px) {
          .hero-subtitle {
            font-size: 1.125rem;
          }
        }

        /* Main Content */
        .about-content {
          max-width: 80rem;
          margin: 0 auto;
          padding: 4rem 1rem;
          background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 50%, #f1f5f9 100%);
        }

        .viewing-notice {
          font-size: 0.875rem;
          color: #64748b;
          font-style: italic;
          margin-bottom: 1.5rem;
          text-align: center;
        }

        .content-section {
          background: white;
          padding: 1.5rem;
          border-radius: 0.75rem;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }

        @media (min-width: 640px) {
          .content-section {
            padding: 2rem;
          }
        }

        .intro-text {
          color: #374151;
          font-size: 1.125rem;
          margin-bottom: 1.5rem;
          text-align: justify;
          line-height: 1.7;
        }

        .section-title {
          font-size: 1.5rem;
          font-weight: 700;
          margin-bottom: 1rem;
          background: linear-gradient(135deg, #2563eb, #7c3aed);
          background-clip: text;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          border-left: 4px solid #2563eb;
          padding-left: 0.75rem;
        }

        @media (min-width: 768px) {
          .section-title {
            font-size: 1.75rem;
          }
        }

        .section-text {
          color: #374151;
          font-size: 1.125rem;
          margin-bottom: 1.5rem;
          text-align: justify;
          line-height: 1.7;
        }

        /* Features Grid */
        .features-grid {
          display: grid;
          gap: 1rem;
          margin-bottom: 1.5rem;
        }

        @media (min-width: 640px) {
          .features-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        .feature-card {
          background: linear-gradient(135deg, #ffffff, #f0f9ff, #faf5ff);
          padding: 0.75rem;
          border-radius: 0.5rem;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          transition: all 0.3s ease;
        }

        .feature-card:hover {
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }

        .feature-text {
          font-weight: 500;
          color: #1f2937;
        }

        /* CTA Box */
        .cta-box {
          background: linear-gradient(135deg, #2563eb, #7c3aed);
          color: white;
          padding: 1.25rem;
          border-radius: 0.75rem;
          box-shadow: 0 10px 25px rgba(37, 99, 235, 0.3);
          font-size: 1.125rem;
          line-height: 1.6;
        }

        /* Back Button */
        .back-button-container {
          text-align: center;
          margin-top: 2.5rem;
        }

        .back-button {
          background: linear-gradient(135deg, #2563eb, #7c3aed);
          color: white;
          padding: 0.75rem 1.5rem;
          border-radius: 0.5rem;
          font-weight: 500;
          border: none;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 6px rgba(37, 99, 235, 0.3);
        }

        .back-button:hover {
          background: linear-gradient(135deg, #1d4ed8, #6d28d9);
          box-shadow: 0 6px 8px rgba(37, 99, 235, 0.4);
          transform: translateY(-2px);
        }

        /* Responsive Design */
        @media (max-width: 768px) {
          .about-content {
            padding: 2rem 1rem;
          }
          
          .hero-title {
            font-size: 1.75rem;
          }
          
          .hero-subtitle {
            font-size: 0.95rem;
          }
          
          .intro-text,
          .section-text {
            font-size: 1rem;
          }
          
          .section-title {
            font-size: 1.375rem;
          }
        }

        @media (max-width: 480px) {
          .about-hero {
            height: 250px;
          }
          
          .hero-title {
            font-size: 1.5rem;
          }
          
          .features-grid {
            grid-template-columns: 1fr;
          }
          
          .cta-box {
            padding: 1rem;
            font-size: 1rem;
          }
        }
      `}</style>
    </div>
  );
}