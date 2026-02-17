import { useState, useEffect } from 'react';

const SHEET_URL = "https://sheets.googleapis.com/v4/spreadsheets/1ZDI3TOYKbliJxHWt76d_-ay6sz0e2OpA6LB63vuKKlk/values/'To Do'/?key=AIzaSyA1T4CcA8nnxMfxShN7Blrinr9y7LL5CzY";

export const useGoogleSheets = (intervalMs = 30000) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    try {
      const response = await fetch(SHEET_URL);
      if (!response.ok) {
        throw new Error('Failed to fetch data from Google Sheets');
      }
      const json = await response.json();
      
      const values = json.values || [];
      const cards = [];

      if (values.length > 0) {
        // Calculate max columns
        const maxCols = Math.max(...values.map(row => row.length));

        for (let col = 0; col < maxCols; col++) {
          const card = {
            title: '',
            items: [],
            className: ''
          };

          for (let row = 0; row < values.length; row++) {
            const val = values[row][col];
            
            if (val && val.trim() !== '') {
              // Matching original logic: i == 1 starts the card (index 1 is second row)
              // But we should be careful: row 0 might be a header we skip, or row 1 is the header.
              // Original code: if (i == 1) { ... h2 ... } else { ... li ... }
              // This implies index 1 is the title.
              if (row === 1) {
                card.title = val;
                card.className = val; // Original code used valList for both card class and h2
              } else if (row > 1) {
                card.items.push(val);
              }
            }
          }
          
          if (card.title) {
            cards.push(card);
          }
        }
      }

      // Simple comparison to prevent unnecessary re-renders
      setData(prevData => {
        if (JSON.stringify(prevData) === JSON.stringify(cards)) {
          return prevData;
        }
        return cards;
      });
      setError(null);
    } catch (err) {
      console.error('Error fetching Google Sheets data:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, intervalMs);
    return () => clearInterval(interval);
  }, [intervalMs]);

  return { data, loading, error };
};
