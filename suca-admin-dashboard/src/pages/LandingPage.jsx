import { useState, useEffect } from "react";
import Navbar from "../components/NavBar";

function LandingPage() {
  const [isVisible, setIsVisible] = useState(false);
  const [currentFeature, setCurrentFeature] = useState(0);

  useEffect(() => {
    setIsVisible(true);

    // Auto-rotate features
    const interval = setInterval(() => {
      setCurrentFeature(prev => (prev + 1) % 3);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const features = [
    {
      title: "AI-Powered Analytics",
      description: "Get deep insights into your learning patterns and performance trends",
      icon: "🧠"
    },
    {
      title: "Personalized Learning",
      description: "Tailored study plans and recommendations based on your unique needs",
      icon: "🎯"
    },
    {
      title: "Real-time Progress",
      description: "Track your academic journey with live performance monitoring",
      icon: "📈"
    }
  ];

  return (
    <div className="landing-container">
      <Navbar />

      {/* Hero Section */}
      <section className="hero-section">
        {/* Animated Background Elements */}
        <div className="background-elements">
          <div className="floating-circle circle-1"></div>
          <div className="floating-circle circle-2"></div>
          <div className="floating-circle circle-3"></div>
          <div className="floating-circle circle-4"></div>
        </div>

        <div className="hero-content">
          {/* Text Section */}
          <div className={`text-section ${isVisible ? 'visible' : ''}`}>
            {/* <div className="badge">
              ✨ AI-Powered Learning Platform
            </div> */}

            <h1 className="hero-title">
              Empowering
              <span className="gradient-text"> Student Success </span>
              with AI
            </h1>

            <p className="hero-description">
              SUCA revolutionizes education with cutting-edge artificial intelligence. Our comprehensive platform provides personalized learning experiences, real-time performance analytics, and adaptive study recommendations to help students achieve their academic goals faster and more effectively.
            </p>

            <div className="cta-container">
              <a
                href="/login"
                className="cta-button"
              >
                Start Your Journey
                <span className="arrow">→</span>
              </a>
            </div>
          </div>

          {/* Image Section */}
          <div className={`image-section ${isVisible ? 'visible' : ''}`}>
            <div className="image-wrapper">
              <img
                src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1471&q=80"
                alt="Students collaborating with AI technology"
                className="hero-image"
              />
            </div>
            <div className="image-glow"></div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="features-container">
          <div className="features-header">
            <h2 className="features-title">
              Why Choose <span className="highlight">SUCA</span>?
            </h2>
            <p className="features-subtitle">
              Our AI-powered platform combines cutting-edge technology with educational expertise to deliver unprecedented learning experiences tailored to each student's unique needs.
            </p>
          </div>

          <div className="features-grid">
            {features.map((feature, index) => (
              <div
                key={index}
                className={`feature-card ${currentFeature === index ? 'active' : ''}`}
              >
                <div className="feature-icon">{feature.icon}</div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-description">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <style>{`
        .landing-container {
          background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
          min-height: 100vh;
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }

        /* Hero Section */
        .hero-section {
          padding: 2rem 1.5rem;
          min-height: 100vh;
          display: flex;
          align-items: center;
          position: relative;
          overflow: hidden;
        }

        .background-elements {
          position: absolute;
          inset: 0;
          overflow: hidden;
          pointer-events: none;
        }

        .floating-circle {
          position: absolute;
          border-radius: 50%;
          opacity: 0.2;
          animation: float 3s ease-in-out infinite;
        }

        .circle-1 {
          top: 5rem;
          left: 2.5rem;
          width: 8rem;
          height: 8rem;
          background: #3b82f6;
          animation-delay: 0s;
          animation-duration: 3s;
        }

        .circle-2 {
          top: 10rem;
          right: 5rem;
          width: 6rem;
          height: 6rem;
          background: #8b5cf6;
          animation-delay: 1s;
          animation-duration: 4s;
        }

        .circle-3 {
          bottom: 8rem;
          left: 25%;
          width: 5rem;
          height: 5rem;
          background: #10b981;
          animation-delay: 2s;
          animation-duration: 5s;
        }

        .circle-4 {
          bottom: 5rem;
          right: 33%;
          width: 7rem;
          height: 7rem;
          background: #f59e0b;
          animation-delay: 1.5s;
          animation-duration: 3.5s;
        }

        .hero-content {
          max-width: 80rem;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 4rem;
          align-items: center;
          position: relative;
          z-index: 10;
        }

        @media (min-width: 1024px) {
          .hero-content {
            flex-direction: row;
          }
        }

        .text-section {
          flex: 1;
          text-align: center;
          transition: all 1s ease;
          opacity: 0;
          transform: translateX(-5rem);
        }

        .text-section.visible {
          opacity: 1;
          transform: translateX(0);
        }

        @media (min-width: 1024px) {
          .text-section {
            text-align: left;
          }
        }

        .badge {
          display: inline-flex;
          align-items: center;
          padding: 0.5rem 1rem;
          background: #dbeafe;
          color: #1e40af;
          border-radius: 9999px;
          font-size: 0.875rem;
          font-weight: 500;
          margin-bottom: 1.5rem;
          animation: pulse 2s ease-in-out infinite;
        }

        .hero-title {
          font-size: 3rem;
          font-weight: 800;
          color: #1e293b;
          line-height: 1.2;
          margin-bottom: 1.5rem;
        }

        @media (min-width: 1024px) {
          .hero-title {
            font-size: 4.5rem;
          }
        }

        .gradient-text {
          background: linear-gradient(135deg, #2563eb, #7c3aed, #1e40af);
          background-clip: text;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .hero-description {
          font-size: 1.25rem;
          color: #475569;
          line-height: 1.7;
          margin-bottom: 2rem;
          max-width: 32rem;
        }

        .cta-container {
          margin-bottom: 2.5rem;
        }

        .cta-button {
          background: linear-gradient(135deg, #2563eb, #7c3aed);
          color: white;
          padding: 1rem 2rem;
          border-radius: 0.75rem;
          box-shadow: 0 10px 25px rgba(37, 99, 235, 0.3);
          font-weight: 600;
          font-size: 1.125rem;
          display: inline-flex;
          align-items: center;
          transition: all 0.3s ease;
          text-decoration: none;
        }

        .cta-button:hover {
          box-shadow: 0 15px 35px rgba(37, 99, 235, 0.4);
          transform: scale(1.05);
        }

        .arrow {
          margin-left: 0.5rem;
          transition: transform 0.3s ease;
        }

        .cta-button:hover .arrow {
          transform: translateX(0.25rem);
        }

        .image-section {
          flex: 1;
          position: relative;
          transition: all 1s ease 0.3s;
          opacity: 0;
          transform: translateX(5rem);
        }

        .image-section.visible {
          opacity: 1;
          transform: translateX(0);
        }

        .image-wrapper {
          position: relative;
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .hero-image {
          width: 100%;
          max-width: 24rem;
          height: auto;
          border-radius: 1.5rem;
          box-shadow: 0 25px 50px rgba(0, 0, 0, 0.15);
          transition: all 0.5s ease;
          border: 1px solid #f1f5f9;
        }

        .image-wrapper:hover .hero-image {
          transform: scale(1.05);
          box-shadow: 0 35px 60px rgba(0, 0, 0, 0.2);
        }

        .image-glow {
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, #60a5fa, #a855f7);
          border-radius: 1.5rem;
          filter: blur(3rem);
          opacity: 0.2;
          z-index: -1;
          transform: scale(1.1);
        }

        /* Features Section */
        .features-section {
          padding: 5rem 1.5rem;
          background: white;
        }

        .features-container {
          max-width: 80rem;
          margin: 0 auto;
        }

        .features-header {
          text-align: center;
          margin-bottom: 4rem;
        }

        .features-title {
          font-size: 3rem;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 1.5rem;
        }

        @media (min-width: 1024px) {
          .features-title {
            font-size: 3.75rem;
          }
        }

        .highlight {
          color: #2563eb;
        }

        .features-subtitle {
          font-size: 1.25rem;
          color: #64748b;
          max-width: 48rem;
          margin: 0 auto;
        }

        .features-grid {
          display: grid;
          gap: 2rem;
          margin-bottom: 4rem;
        }

        @media (min-width: 768px) {
          .features-grid {
            grid-template-columns: repeat(3, 1fr);
          }
        }

        .feature-card {
          background: linear-gradient(135deg, #f8fafc, white);
          padding: 2rem;
          border-radius: 1rem;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.08);
          transition: all 0.3s ease;
          border: 1px solid #f1f5f9;
          text-align: center;
        }

        .feature-card.active {
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
          transform: scale(1.05);
          border: 2px solid #3b82f6;
        }

        .feature-card:hover {
          box-shadow: 0 15px 35px rgba(0, 0, 0, 0.12);
          transform: scale(1.05);
        }

        .feature-icon {
          font-size: 3rem;
          margin-bottom: 1rem;
        }

        .feature-title {
          font-size: 1.5rem;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 0.75rem;
        }

        .feature-description {
          color: #64748b;
          line-height: 1.6;
        }

        /* Animations */
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-1.25rem) rotate(2deg); }
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.8; }
        }

        /* Responsive Design */
        @media (max-width: 768px) {
          .hero-title {
            font-size: 2.5rem;
          }
          
          .features-title {
            font-size: 2.5rem;
          }
          
          .hero-description,
          .features-subtitle {
            font-size: 1.125rem;
          }
        }

        @media (max-width: 480px) {
          .hero-title {
            font-size: 2rem;
          }
          
          .features-title {
            font-size: 2rem;
          }
        }
      `}</style>
    </div>
  );
}

export default LandingPage;