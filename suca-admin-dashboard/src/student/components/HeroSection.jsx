import React from 'react';
import '../styles/HeroSection.css';
import { useNavigate } from 'react-router-dom';

export default function HeroSection() {
  const navigate = useNavigate();

  return (
    <section className="hero">
      <h1>Empowering Student Success with AI</h1>
      <p>
        SUCA is your AI-powered academic assistant for insights, improvement,
        and success. Track performance, analyze behavior, and personalize learning — all in one platform.
      </p>
      <button className="get-started-btn" onClick={() => navigate('/login')}>
        Get Started
      </button>
    </section>
  );
}
