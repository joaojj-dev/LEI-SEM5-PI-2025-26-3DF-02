import './commands';

Cypress.on('uncaught:exception', () => {
  // Avoid test failures due to unrelated console errors in dev
  return false;
});
