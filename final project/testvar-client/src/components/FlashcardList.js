import React, { useEffect, useState } from 'react';
import { getFlashcards } from '../services/api'; 

const FlashcardList = () => {
  const [flashcards, setFlashcards] = useState([]); // Initialize as an empty array
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchFlashcards = async () => {
      try {
        const data = await getFlashcards(); // Fetch the flashcards
        setFlashcards(data);
        setLoading(false); // Data loaded, set loading to false
      } catch (err) {
        setError('Failed to fetch flashcards');
        setLoading(false);
      }
    };

    fetchFlashcards();
  }, []); // Empty dependency array to run only once on mount

  if (loading) {
    return <div>Loading...</div>; // Show loading indicator while fetching data
  }

  if (error) {
    return <div>{error}</div>; // Show error message if there's an error
  }

  return (
    <div>
      <h2>Flashcards</h2>
      <ul>
        {flashcards.map((card) => (
          <li key={card.id}>
            <h3>{card.question}</h3>
            <p>{card.answer}</p>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default FlashcardList;
