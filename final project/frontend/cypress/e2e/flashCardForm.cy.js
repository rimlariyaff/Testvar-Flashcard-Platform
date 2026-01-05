describe('Flashcard API Tests', () => {
  const API_URL = 'http://localhost:5000/api/flashcards';

  beforeEach(() => {
    // Mock user authentication by intercepting requests to your authentication middleware or API
    cy.intercept('POST', 'http://localhost:5000/api/login', {
      statusCode: 200,
      body: {
        token: 'fake-jwt-token',
      },
    }).as('login');

    // Save token to localStorage or cookies to simulate logged-in state
    cy.visit('http://localhost:3000/login'); // Assuming you have a login page
    cy.window().then((win) => {
      win.localStorage.setItem('token', 'fake-jwt-token');
    });

    cy.intercept('POST', 'http://localhost:5000/api/flashcards', {
      statusCode: 201,
      body: { message: 'Flashcard created successfully' }, // Mocked response
    }).as('createFlashcard');
  });

  it('creates a flashcard successfully when authenticated', () => {
    // Mock authenticated API response
    cy.intercept('POST', API_URL, {
      statusCode: 201,
      body: {
        id: 1,
        question: 'What is Cypress?',
        answer: 'Cypress is a testing tool.',
        createdBy: 'test@example.com',
      },
    });

    // Visit the Flashcard form
    cy.visit('http://localhost:3000/create');

    // Fill out the form
    cy.get('input[placeholder="Enter the question"]').type('What is Cypress?');
    cy.get('textarea[placeholder="Enter the answer"]').type('Cypress is a testing tool.');

    // Submit the form
    cy.get('button[type="submit"]').click();

    // Assert success message is displayed
    cy.contains('Flashcard created!', { timeout: 10000 }).should('be.visible');
  });

  it('displays an error when daily limit is reached', () => {
    // Mock API response for daily limit error
    cy.intercept('POST', API_URL, {
      statusCode: 400,
      body: {
        error: 'Daily limit of 20 flashcards reached.',
      },
    });

    // Visit the Flashcard form
    cy.visit('http://localhost:3000/create');

    // Fill out the form
    cy.get('input[placeholder="Enter the question"]').type('What is Cypress?');
    cy.get('textarea[placeholder="Enter the answer"]').type('Cypress is a testing tool.');

    // Submit the form
    cy.get('button[type="submit"]').click();

    // Assert error message is displayed
    cy.contains('Daily limit reached. You can only create 20 flashcards per day.', { timeout: 10000 }).should('be.visible');
  });

  it('handles validation errors', () => {
    // Attempt to submit an empty form
    cy.visit('http://localhost:3000/create');
    cy.get('button[type="submit"]').click();

    // Assert validation error is displayed
    cy.contains('Question and answer are required.', { timeout: 10000 }).should('be.visible');
  });
});
