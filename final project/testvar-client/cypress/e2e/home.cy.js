describe('Home Component', () => {
  it('should render the navbar with links and default content', () => {
    cy.visit('http://localhost:3000/home'); 

    // Check if the navbar exists
    cy.get('.navbar').should('exist');

    // Check if the "Create" link is visible
    cy.get('.nav-link').contains('Create').should('be.visible');
    // Check if the "Study" link is visible
    cy.get('.nav-link').contains('Study').should('be.visible');
    // Check if the "Log Out" link is visible
    cy.get('.nav-link').contains('Log Out').should('be.visible');

    // Check if the default content is rendered (home-title)
    cy.get('.home-title').should('contain.text', 'Welcome to the Flashcard System');
  });

  it('should navigate to the correct routes when clicking the navbar links', () => {
    cy.visit('http://localhost:3000/home'); 

    // Click on "Create" and check if it navigates to /create
    cy.get('.nav-link').contains('Create').click();
    cy.url().should('include', '/create');

    // Go back to home
    cy.visit('http://localhost:3000/home');

    // Click on "Study" and check if it navigates to /study
    cy.get('.nav-link').contains('Study').click();
    cy.url().should('include', '/study');

    // Go back to home
    cy.visit('http://localhost:3000/home');

    // Click on "Log Out" and check if it navigates to the root ("/")
    cy.get('.nav-link').contains('Log Out').click();
    cy.url().should('equal', 'http://localhost:3000/');
  });

  it('should render children content if passed', () => {
    const testContent = 'Welcome to the Flashcard System';

    cy.visit('http://localhost:3000/home'); 

    // Render the component with children
    cy.get('.content').should('contain.text', testContent);
  });

  it('should have correct CSS classes applied to elements', () => {
    cy.visit('http://localhost:3000/home'); 

    // Check if the navbar has the correct class
    cy.get('.navbar').should('have.class', 'navbar');
    // Check if the nav list has the correct class
    cy.get('.nav-list').should('have.class', 'nav-list');
    // Check if the home title has the correct class
    cy.get('.home-title').should('have.class', 'home-title');
  });
});
