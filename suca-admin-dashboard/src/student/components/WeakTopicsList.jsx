import React from 'react';
import '../styles/WeakTopicsList.css';

const WeakTopicsList = ({ topics, title = "Focus Areas Needing Improvement" }) => {
  return (
    <div className="weak-topics-container">
      <div className="weak-topics-header">
        <div className="weak-topics-title-wrapper">
          <span className="weak-topics-icon">!</span>
          <h2 className="weak-topics-title">{title}</h2>
        </div>
        <p className="weak-topics-subtitle">Recommended priority topics for review</p>
      </div>
      
      <div className="weak-topics-grid">
        {topics.map((topic, idx) => (
          <div key={idx} className="weak-topic-card">
            <div className="weak-topic-content">
              <span className="weak-topic-badge">Weak</span>
              <h3 className="weak-topic-name">{topic}</h3>
            </div>
            <button className="weak-topic-action">
              <span className="action-text">Study Now</span>
              <span className="action-arrow">→</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WeakTopicsList;