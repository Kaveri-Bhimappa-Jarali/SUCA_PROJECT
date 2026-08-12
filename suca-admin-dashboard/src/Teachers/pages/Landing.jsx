import React from 'react';
import Navbar from '../components/Navbar';
import { useNavigate } from 'react-router-dom';

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="px-8 py-24 md:px-20">
        <h1 className="text-4xl md:text-5xl font-extrabold mb-6 text-gray-800">
          Empowering Student Success with AI
        </h1>
        <p className="text-gray-600 text-lg md:text-xl mb-8 max-w-2xl">
          SUCA is your AI-powered academic assistant for insights, improvement, and success.
          Track performance, analyze behavior, and personalize learning — all in one platform.
        </p>
        <button
          onClick={() => navigate('/login')}
          className="bg-blue-700 hover:bg-blue-800 text-white font-medium px-6 py-3 rounded"
        >
          Get Started
        </button>
      </div>
    </div>
  );
}
