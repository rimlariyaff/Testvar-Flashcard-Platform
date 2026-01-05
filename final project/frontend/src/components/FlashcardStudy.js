import React, { useState, useEffect } from 'react';
import { getFlashcards } from '../services/api';
import './FlashcardStudy.css';  
import Home from './Home';

function FlashcardStudy() {
  const [flashcards, setFlashcards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const response = await getFlashcards();
        console.log(response);
        setFlashcards(response || []);
      } catch (err) {
        console.error("Error fetching flashcards:", err);
        setError("Failed to load flashcards. Please try again later.");
      }
    }
    fetchData();
  }, []);

  if (error) return <p>{error}</p>;
  if (flashcards.length === 0) return <p>Loading flashcards...</p>;

  const card = flashcards[currentIndex] || { question: "No Title", answer: "No Content" };

  const handleNext = () => {
    if (flashcards.length === 0) return;
    setShowAnswer(false);
    setCurrentIndex((prevIndex) => (prevIndex + 1) % flashcards.length);
  };

  const handlePrevious = () => {
    if (flashcards.length === 0) return;
    setShowAnswer(false);
    setCurrentIndex((prevIndex) => (prevIndex - 1 + flashcards.length) % flashcards.length);
  };

  return (
    <Home>
      <div className="flashcard-container">
        <h3>{card.question}</h3>
        <p className='para'>{showAnswer ? card.answer : 'Click to reveal the answer'}</p>
        <button onClick={() => setShowAnswer((prev) => !prev)} className='btn'>
          {showAnswer ? "Hide Answer" : "Reveal Answer"}
        </button>
          <button className='btn' onClick={handlePrevious}>Previous</button>
          <button className='btn' onClick={handleNext}>Next</button>
      </div>
    </Home>
  );
}

export default FlashcardStudy;
