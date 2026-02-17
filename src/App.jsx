import React, { useState, useEffect } from 'react';
import ToDoCard from './components/ToDoCard';
import { useGoogleSheets } from './hooks/useGoogleSheets';
import './App.css';

const SKINS = ["one", "two", "three", "four", "six"];

function App() {
  const { data: cards, loading, error } = useGoogleSheets(30000);
  const [skin, setSkin] = useState(SKINS[0]);

  // Handle skin toggle (randomly every 8 hours - using a shorter time for demo/testability if needed, but original was 288*10000ms)
  useEffect(() => {
    const skinToggle = () => {
      const randomSkin = SKINS[Math.floor(Math.random() * SKINS.length)];
      setSkin(randomSkin);
    };

    // Trigger initially
    skinToggle();

    // original logic was 288*10000 ms = 2,880,000 ms = 48 minutes? 
    // Wait: 288 * 10,000 = 2,880,000 ms. 2,880,000 / 1000 = 2,880 seconds. 2,880 / 60 = 48 minutes.
    // The comment said 8 hours. 8 hours = 8 * 60 * 60 * 1000 = 28,800,000 ms.
    // The original code had setInterval(skinToggle, 288*10000); which is 48 mins.
    // I'll stick to the original code's timing.
    const interval = setInterval(skinToggle, 288 * 10000);
    return () => clearInterval(interval);
  }, []);

  // Update body class for skinning
  useEffect(() => {
    document.body.className = skin;
  }, [skin]);

  if (loading && cards.length === 0) {
    return (
      <div className="container d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <div className="spinner-border text-light" role="status">
          <span className="sr-only">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      {error && (
        <div className="alert alert-danger" role="alert">
          Error: {error}
        </div>
      )}
      <div className="card-columns">
        {cards.map((card, index) => (
          <ToDoCard
            key={index}
            title={card.title}
            items={card.items}
            className={card.className}
          />
        ))}
      </div>
    </div>
  );
}

export default App;
