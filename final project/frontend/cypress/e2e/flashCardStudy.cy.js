describe('FlashcardStudy Component', () => {
  const authToken = 'your-authentication-token'; // Use a valid token for testing

  beforeEach(() => {
    // Mock the API response for getFlashcards service with authentication token
    cy.intercept('GET', 'http://localhost:5000/api/flashcards', (req) => {
      req.headers['Authorization'] = `Bearer ${authToken}`; 
      req.reply({
        statusCode: 200,
        body: [
          { question: 'What is 2+2?', answer: '4' },
          { question: 'What is the capital of France?', answer: 'Paris' },
        ],
      });
    }).as('getFlashcards');

    // Set the token in localStorage or as needed for the test
    localStorage.setItem('token', authToken);

    // Visit the component in the app
    cy.visit('http://localhost:3000/study'); 
  });

  it('should display loading text initially', () => {
    // Check if loading text is shown while the API request is being processed
    cy.contains('Loading flashcards...');
  });

  it('should display flashcards after loading', () => {
    // Wait for the API call to be completed
    cy.wait('@getFlashcards');

    // Check if the first flashcard's question is displayed
    cy.contains('What is 2+2?');
  });

  it('should toggle the answer visibility when clicking "Reveal Answer" and "Hide Answer"', () => {
    // Wait for the flashcards to load
    cy.wait('@getFlashcards');

    // Click the button to reveal the answer
    cy.get('.btn').contains('Reveal Answer').click();
    
    // Check if the answer is revealed
    cy.contains('4');

    // Click the button to hide the answer
    cy.get('.btn').contains('Hide Answer').click();
    
    // Check if the answer is hidden
    cy.contains('Click to reveal the answer');
  });

  it('should navigate to the next flashcard when clicking "Next"', () => {
    // Wait for the flashcards to load
    cy.wait('@getFlashcards');

    // Check the first flashcard's question
    cy.contains('What is 2+2?');

    // Click the "Next" button
    cy.get('.btn').contains('Next').click();

    // Check if the next flashcard's question is displayed
    cy.contains('What is the capital of France?');
  });

  it('should navigate to the previous flashcard when clicking "Previous"', () => {
    // Wait for the flashcards to load
    cy.wait('@getFlashcards');

    // Navigate to the second flashcard
    cy.get('.btn').contains('Next').click();

    // Check the second flashcard's question
    cy.contains('What is the capital of France?');

    // Click the "Previous" button
    cy.get('.btn').contains('Previous').click();

    // Check if it navigated back to the first flashcard
    cy.contains('What is 2+2?');
  });

  it('should show error message if the API request fails', () => {
    // Simulate a failed API request with authentication
    cy.intercept('GET', '/api/flashcards', (req) => {
      req.headers['Authorization'] = `Bearer ${authToken}`; 
      req.reply({
        statusCode: 500,
        body: { error: 'Failed to load flashcards' },
      });
    }).as('getFlashcardsFailure');

    // Visit the component again
    cy.visit('http://localhost:3000/study');

    // Wait for the failed API request
    cy.wait('@getFlashcardsFailure');

    // Check if the error message is displayed
    cy.contains('Failed to load flashcards. Please try again later.');
  });
});
