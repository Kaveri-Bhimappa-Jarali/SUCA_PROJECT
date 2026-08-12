import React, { useEffect, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';
import axios from 'axios';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

// Dummy fallback data
const dummyData = [
  { subject: "DBMS", score: 72 },
  { subject: "Data Structures", score: 65 },
  { subject: "Java", score: 80 },
  { subject: "AIML", score: 58 },
  { subject: "Operating Systems", score: 75 }
];

const SubjectChart = ({ studentId }) => {
  const [scores, setScores] = useState([]);

  useEffect(() => {
    const fetchScores = async () => {
      try {
        const res = await axios.get(`http://localhost:8000/api/predict-performance?student_id=${studentId}`);
        if (Array.isArray(res.data) && res.data.length > 0) {
          setScores(res.data);
        } else {
          console.warn("No backend data, using dummy data.");
          setScores(dummyData);
        }
      } catch (error) {
        console.error("Backend error:", error.message);
        setScores(dummyData);
      }
    };

    fetchScores();
  }, [studentId]);

  const data = {
    labels: scores.map(item => item.subject),
    datasets: [
      {
        label: 'Score (%)',
        data: scores.map(item => item.score),
        backgroundColor: scores.map(item => {
          if (item.score < 50) return '#f87171';   // red
          if (item.score < 75) return '#fbbf24';   // yellow
          return '#34d399';                        // green
        })
      }
    ]
  };

  const options = {
    responsive: true,
    plugins: {
      title: {
        display: true,
        text: 'Subject-wise Performance'
      }
    },
    scales: {
      y: {
        min: 0,
        max: 100,
        ticks: { stepSize: 20 }
      }
    }
  };

  return (
    <div style={{ maxWidth: 700, margin: '0 auto' }}>
      <Bar data={data} options={options} />
    </div>
  );
};

export default SubjectChart;
