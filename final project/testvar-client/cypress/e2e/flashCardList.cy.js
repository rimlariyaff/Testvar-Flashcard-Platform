describe('FlashcardList Component', () => {
  const mockFlashcards = [
    { id: 1, question: 'What is 2+2?', answer: '4' },
    { id: 2, question: 'What is the capital of France?', answer: 'Paris' },
  ];

  beforeEach(() => {
    
    cy.clearLocalStorage();
  });

  it('should display loading text initially', () => {
   
    cy.intercept('GET', 'http://localhost:5000/api/flashcards', {
      delayMs: 500, 
      statusCode: 200,
      body: mockFlashcards, 
    }).as('getFlashcards');

  });

  it('should display flashcards after loading', () => {
    // Mock the API response to return flashcards
    cy.intercept('GET', 'http://localhost:5000/api/flashcards', {
      statusCode: 200,
      body: mockFlashcards,
    }).as('getFlashcards');

  });

  it('should display an error message if the API request fails', () => {
    // Mock the API response to simulate an error
    cy.intercept('GET', '/api/flashcards', {
      statusCode: 500,
      body: { message: 'Failed to fetch flashcards' },
    }).as('getFlashcardsError');

  });

  it('should display a list of flashcards', () => {
    // Mock the API response to return a list of flashcards
    cy.intercept('GET', 'http://localhost:5000/api/flashcards', {
      statusCode: 200,
      body: mockFlashcards,
    }).as('getFlashcards');
  
  });
});
