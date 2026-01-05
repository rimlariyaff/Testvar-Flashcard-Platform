describe('Login Component', () => {
  const apiUrl = 'http://localhost:5000/api/login';
  const validEmail = 'test@example.com';
  const validPassword = 'password123';
  const invalidPassword = 'wrongpassword';
  const homeUrl = 'http://localhost:3000/home';

  beforeEach(() => {
    cy.visit('http://localhost:3000/login'); 
  });

  it('renders the login form correctly', () => {
    cy.get('.login-container').should('exist');
    cy.get('form.login-form').should('exist');
    cy.get('#email').should('be.visible').and('have.attr', 'type', 'email');
    cy.get('#password').should('be.visible').and('have.attr', 'type', 'password');
    cy.get('.login-button').should('be.visible').and('contain.text', 'Login');
  });

  it('logs in successfully with valid credentials', () => {
    // Mock the API response for successful login
    cy.intercept('POST', apiUrl, {
      statusCode: 200,
      body: { token: 'mockToken' }, // Mock token
    }).as('loginRequest');

    cy.get('#email').type(validEmail);
    cy.get('#password').type(validPassword);
    cy.get('.login-button').click();

    cy.wait('@loginRequest').then((interception) => {
      // Assert the API received the correct payload
      expect(interception.request.body).to.deep.equal({ email: validEmail, password: validPassword });
    });

    // Verify token is saved in localStorage
    cy.window().then((window) => {
      expect(window.localStorage.getItem('token')).to.equal('mockToken');
    });

    // Assert navigation to the home page
    cy.url().should('include', homeUrl);
  });

  it('shows an error message for invalid credentials', () => {
    // Mock the API response for invalid credentials
    cy.intercept('POST', apiUrl, {
      statusCode: 400,
      body: { message: 'Invalid credentials' },
    }).as('loginRequest');

    cy.get('#email').type(validEmail);
    cy.get('#password').type(invalidPassword);
    cy.get('.login-button').click();

    cy.wait('@loginRequest');

    // Assert error message is displayed
    cy.get('p').should('contain.text', 'Invalid credentials');
  });

  it('handles database errors gracefully', () => {
    // Mock the API response for a server error
    cy.intercept('POST', apiUrl, {
      statusCode: 500,
      body: { message: 'Database error' },
    }).as('loginRequest');

    cy.get('#email').type(validEmail);
    cy.get('#password').type(validPassword);
    cy.get('.login-button').click();

    cy.wait('@loginRequest');

    // Assert generic error message is displayed
    cy.get('p').should('contain.text', 'Database error');
  });

  it('contains navigation links', () => {
    // Check the 'Forgot Password?' link
    cy.get('a.register-link')
      .contains('Forgot Password?')
      .should('have.attr', 'href', '/forgot-password');

    // Check the 'Register' link
    cy.get('a.register-link')
      .contains('Register')
      .should('have.attr', 'href', '/register');
  });
});
