import { useState, useEffect, useCallback } from 'react';
import Pusher from 'pusher-js';

const SHEET_URL = "https://sheets.googleapis.com/v4/spreadsheets/1ZDI3TOYKbliJxHWt76d_-ay6sz0e2OpA6LB63vuKKlk/values/'To Do'/?key=AIzaSyA1T4CcA8nnxMfxShN7Blrinr9y7LL5CzY";

const PUSHER_KEY = "7d71ed74864c85a1dfce";
const PUSHER_CLUSTER = "us2";

export const useGoogleSheets = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      const response = await fetch(SHEET_URL);
      if (!response.ok) {
        throw new Error('Failed to fetch data from Google Sheets');
      }
      const json = await response.json();

      const values = json.values || [];
      const cards = [];

      if (values.length > 0) {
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
              if (row === 1) {
                card.title = val;
                card.className = val;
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
  }, []);

  useEffect(() => {
    // Initial fetch
    fetchData();

    // Set up Pusher to listen for "instant" updates
    const pusher = new Pusher(PUSHER_KEY, {
      cluster: PUSHER_CLUSTER,
    });

    const channel = pusher.subscribe('google-sheets');

    // When the Google Script tells us data changed, we re-fetch
    channel.bind('data-changed', () => {
      console.log('Sheet update detected via WebSocket! Re-fetching...');
      fetchData();
    });

    return () => {
      channel.unbind_all();
      channel.unsubscribe();
      pusher.disconnect();
    };
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
};
