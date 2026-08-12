import React from 'react';
import '../styles/TestHistoryCard.css';

const TestHistoryCard = ({ test }) => {
  return (
    <div className="test-history-card">
      <h4>{test.subject}</h4>
      <p>Score: {test.score} / {test.total}</p>
      <p>Date: {test.timestamp}</p>
      <span className={`badge ${test.score / test.total < 0.5 ? 'high' : test.score / test.total < 0.75 ? 'medium' : 'low'}`}>
        {test.score / test.total < 0.5 ? 'High Risk' : test.score / test.total < 0.75 ? 'Medium Risk' : 'Low Risk'}
      </span>
    </div>
  );
};

export default TestHistoryCard;
