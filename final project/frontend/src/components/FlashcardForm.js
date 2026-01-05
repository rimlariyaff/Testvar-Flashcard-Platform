import React, { useState, useEffect } from 'react';
import { createFlashcard, getFlashcards } from '../services/api';
import './FlashcardForm.css';  
import Home from './Home';

function FlashcardForm() {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [flashcardCount, setFlashcardCount] = useState(0);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    // Fetch the flashcard count for today on component mount
    const fetchFlashcards = async () => {
      try {
        const flashcards = await getFlashcards();
        const today = new Date().toISOString().split('T')[0]; // Get today's date in YYYY-MM-DD format
  
        const todayCount = flashcards.filter(flashcard => {
          // Validate createdAt field
          if (!flashcard.createdAt) return false; // Skip if createdAt is missing
  
          const createdDate = new Date(flashcard.createdAt);
          if (isNaN(createdDate)) return false; // Skip if createdDate is invalid
  
          return createdDate.toISOString().split('T')[0] === today; // Compare creation date with today's date
        }).length;
  
        setFlashcardCount(todayCount); // Set today's flashcard count
      } catch (error) {
        console.error("Error fetching flashcards:", error);
      }
    };
  
    fetchFlashcards();
  }, []);
  
  useEffect(() => {
    if (error || message) {
      const timer = setTimeout(() => {
        setError('');
        setMessage('');
      }, 4000); // Clear messages after 4 seconds

      return () => clearTimeout(timer); // Cleanup timer
    }
  }, [error, message]); 
  
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!question.trim() || !answer.trim()) {
      setError('Question and answer are required.');
      setMessage('');
      return;
    }

    try {
      await createFlashcard({ question, answer });
      setMessage('Flashcard created!');
      setQuestion('');
      setAnswer('');
      setError('');
      setFlashcardCount(flashcardCount + 1); // Increment flashcard count for the day
    } catch (error) {
      setError('Daily limit reached. You can only create 20 flashcards per day.');
      setMessage('');
    }
  };

  return (
    <Home>
      <div className="flashcard-form-container">
        <form onSubmit={handleSubmit}>
          <div>
            <label>Question</label>
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Enter the question"
            />
          </div>
          <div>
            <label>Answer</label>
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Enter the answer"
            ></textarea>
          </div>
          <button type="submit" >Create</button>
        </form>
        {error && <p style={{color: 'red'}} className="error-message">{error}</p>}
        {message && <p style={{color: 'blue'}} >{message}</p>}
      </div>
    </Home>
  );
}

export default FlashcardForm;
