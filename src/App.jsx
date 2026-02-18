import React, { useState, useEffect } from 'react';
import ToDoCard from './components/ToDoCard';
import { useGoogleSheets } from './hooks/useGoogleSheets';
import './App.css';

const SKINS = ["one", "two", "three", "four", "six"];

function App() {
  const { data: cards, loading, error } = useGoogleSheets(30000);
  const [skin, setSkin] = useState(SKINS[0]);

  // Handle skin toggle
  useEffect(() => {
    const skinToggle = () => {
      const randomSkin = SKINS[Math.floor(Math.random() * SKINS.length)];
      setSkin(randomSkin);
    };

    // Trigger initially
    skinToggle();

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
