describe('ForgotPassword Component with Authentication', () => {
  const mockEmail = 'test@example.com';
  const mockNewPassword = 'NewPassword123';
  const mockConfirmPassword = 'NewPassword123';
  const mockErrorMessage = 'Failed to reset password. Please try again.';
  const validToken = 'valid-jwt-token'; 

  beforeEach(() => {
    // Set the token in localStorage to simulate authentication
    localStorage.setItem('token', validToken);
    
    cy.clearLocalStorage(); 
  });

  it('should display form fields for email, new password, and confirm password', () => {
    cy.visit('http://localhost:3000/forgot-password'); 

  
    cy.get('#email').should('be.visible');
 
    cy.get('#newPassword').should('be.visible');
  
    cy.get('#confirmPassword').should('be.visible');
  });

  it('should show an error message if passwords do not match', () => {
    cy.visit('http://localhost:3000/forgot-password'); 

    // Type in email and passwords
    cy.get('#email').type(mockEmail);
    cy.get('#newPassword').type(mockNewPassword);
    cy.get('#confirmPassword').type('DifferentPassword'); 


    cy.get('form').submit();

    // Check for error message about password mismatch
    cy.contains('Passwords do not match!');
  });

  it('should successfully reset the password if inputs are valid and authenticated', () => {
    cy.intercept('POST', '/api/reset-password', {
      statusCode: 200,
      body: { message: 'Password reset successful.' },
    }).as('resetPasswordRequest');

    cy.visit('http://localhost:3000/forgot-password'); 

    // Type in email and matching passwords
    cy.get('#email').type(mockEmail);
    cy.get('#newPassword').type(mockNewPassword);
    cy.get('#confirmPassword').type(mockConfirmPassword);

   
    cy.get('form').submit();

    // Wait for the API call to complete
    cy.wait('@resetPasswordRequest');

    cy.url().should('include', '/login');
  });

  it('should display an error message if the API request fails with authentication', () => {
    cy.intercept('POST', '/api/reset-password', {
      statusCode: 401,
      body: { message: 'Unauthorized: Invalid token' },
    }).as('resetPasswordRequestError');

    cy.visit('http://localhost:3000/forgot-password'); 

    // Type in email and matching passwords
    cy.get('#email').type(mockEmail);
    cy.get('#newPassword').type(mockNewPassword);
    cy.get('#confirmPassword').type(mockConfirmPassword);

    cy.get('form').submit();

    // Wait for the API call to complete
    cy.wait('@resetPasswordRequestError');

    // Check if the error message is displayed
    cy.contains('Unauthorized: Invalid token');
  });

  it('should show an error if passwords do not match in the backend validation', () => {
    cy.intercept('POST', '/api/reset-password', {
      statusCode: 400,
      body: { message: 'Passwords do not match' },
    }).as('resetPasswordRequestBackendError');

    cy.visit('http://localhost:3000/forgot-password'); 

    // Type in email and passwords
    cy.get('#email').type(mockEmail);
    cy.get('#newPassword').type(mockNewPassword);
    cy.get('#confirmPassword').type(mockConfirmPassword);

    // Submit the form
    cy.get('form').submit();

    // Wait for the API call to complete
    cy.wait('@resetPasswordRequestBackendError');

    // Check if the backend error message is displayed
    cy.contains('Passwords do not match');
  });
});
