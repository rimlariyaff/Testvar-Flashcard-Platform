describe('Register Component Tests', () => {
  beforeEach(() => {
    // Visit the register page 
    cy.visit('http://localhost:3000/register');
  });

  it('renders the register form correctly', () => {
    // Check if all fields are visible
    cy.get('#name').should('be.visible');
    cy.get('#email').should('be.visible');
    cy.get('#password').should('be.visible');
    cy.get('.login-button').should('be.visible');
  });

  it('shows error for short passwords', () => {
    // Fill out the form with a short password
    cy.get('#name').type('John Doe');
    cy.get('#email').type('john.doe@example.com');
    cy.get('#password').type('short');
    cy.get('.login-button').click();

    // Check if the error message appears
    cy.contains('Password must be at least 8 characters').should('be.visible');
  });

  it('submits the form successfully', () => {
    // Mock the API call
    cy.intercept('POST', 'http://localhost:5000/api/register', {
      statusCode: 200,
      body: { message: 'Registration successful' },
    });

    // Fill out the form with valid data
    cy.get('#name').type('John Doe');
    cy.get('#email').type('john.doe@example.com');
    cy.get('#password').type('validpassword');
    cy.get('.login-button').click();

    // Check if navigation happens (e.g., redirect to /login)
    cy.url().should('include', '/login');
  });

  it('displays server error on failed registration', () => {
    // Mock the API call for an error response
    cy.intercept('POST', 'http://localhost:5000/api/register', {
      statusCode: 400,
      body: { message: 'Registration failed' },
    });

    // Fill out the form with valid data
    cy.get('#name').type('John Doe');
    cy.get('#email').type('john.doe@example.com');
    cy.get('#password').type('validpassword');
    cy.get('.login-button').click();

    // Check if the error message appears
    cy.contains('Registration failed').should('be.visible');
  });
});
