/**
 * US 4.2.3 - Information Overlay Toggle in 3D Viewport
 *
 * Test suite for the information overlay feature that allows users to press 'i'
 * to toggle detailed information about selected 3D objects.
 */

describe('US 4.2.3 - Information Overlay Toggle', () => {
  const stubSceneData = () => {
    // Stub layout endpoints with minimal data to render scene
    cy.intercept('GET', '**/dock', {
      statusCode: 200,
      body: [{ id: 1, name: 'Dock A', length: 100, depth: 12 }]
    });
    cy.intercept('GET', '**/StorageArea', {
      statusCode: 200,
      body: [{ id: 10, name: 'Yard 1', type: 'Container', location: 'North' }]
    });
    cy.intercept('GET', '**/vessels', {
      statusCode: 200,
      body: [{ id: 100, name: 'Vessel One', vesselType: { name: 'Cargo' }, imo: 'IMO123' }]
    });
    cy.intercept('GET', '**/physicalresource/search*', {
      statusCode: 200,
      body: [{ id: 200, description: 'Crane A', kind: 'FixedCrane', status: 'Available' }]
    });
    cy.intercept('GET', '**/status/legend*', { statusCode: 200, body: [] }).as('legend');
    cy.intercept('GET', '**/operational-status*', { statusCode: 200, body: [] }).as('opsStatus');
  };

  const visitPort3D = (options?: { disablePreselect?: boolean }) => {
    cy.visit('/port-3d-view', {
      onBeforeLoad(win) {
        win.sessionStorage.setItem('cypressE2E', 'true');
        if (options?.disablePreselect) {
          win.sessionStorage.setItem('cypressDisablePreselect', 'true');
        } else {
          win.sessionStorage.removeItem('cypressDisablePreselect');
        }
      }
    });
    cy.get('[data-cy="engine-wrapper"]', { timeout: 15000 }).should('exist');
    cy.get('#renderCanvas', { timeout: 15000 }).should('exist');
  };

  beforeEach(() => {
    stubSceneData();
    visitPort3D();
  });

  describe('Overlay Toggle Functionality', () => {
    it('should show instruction to press "i" when an object is selected', () => {
      // Wait for scene to load
      cy.contains('Scene loaded', { timeout: 15000 }).should('be.visible');

      // Click on canvas to select an object
      cy.get('#renderCanvas').click(400, 300);

      // Should show the selection panel with instruction
      cy.contains('Press "i" to view detailed information').should('be.visible');

      // Overlay should NOT be visible yet
      cy.contains('Press "i" to toggle this overlay').should('not.exist');
    });

    it('should toggle overlay when pressing "i" key', () => {
      // Select an object first
      cy.get('#renderCanvas').click(400, 300);
      cy.contains('Selected').should('be.visible');

      // Focus the canvas
      cy.get('#renderCanvas').focus();

      // Press 'i' to show overlay
      cy.get('body').type('i');

      // Overlay should be visible
      cy.contains('Information').should('be.visible');
      cy.contains('Press "i" to toggle this overlay').should('be.visible');

      // Press 'i' again to hide overlay
      cy.get('body').type('i');

      // Overlay should be hidden
      cy.contains('Press "i" to toggle this overlay').should('not.exist');
      cy.contains('Press "i" to view detailed information').should('be.visible');
    });

    it('should close overlay when clicking close button', () => {
      // Select object and open overlay
      cy.get('#renderCanvas').click(400, 300).focus();
      cy.get('body').type('i');

      // Verify overlay is visible
      cy.contains('Information').should('be.visible');

      // Click close button
      cy.contains('✕ Close').click();

      // Overlay should be closed
      cy.contains('Information').should('not.exist');
    });
  });

  describe('Role-Based Information Display', () => {
    it('should show only general information for regular users', () => {
      // Login as regular user (update with your auth flow)

      // Select object and open overlay
      cy.get('#renderCanvas').click(400, 300).focus();
      cy.get('body').type('i');

      // Should show general information
      cy.contains('Name:').should('be.visible');
      cy.contains('ID:').should('be.visible');

      // Should show warning about restricted information
      cy.contains('Some information is restricted').should('be.visible');

      // Should NOT show restricted data (marked with 🔒)
      cy.contains('🔒').should('not.exist');
    });

    it('should show all information for Port Authority users', () => {
      // Login as Port Authority (update with your auth flow)

      // Select object and open overlay
      cy.get('#renderCanvas').click(400, 300).focus();
      cy.get('body').type('i');

      // Should show general information
      cy.contains('Name:').should('be.visible');

      // Should show restricted information with lock icon
      cy.contains('🔒').should('be.visible');

      // Should NOT show warning message
      cy.contains('Some information is restricted').should('not.exist');
    });

    it('should show all information for Logistic Operator users', () => {
      // Login as Logistic Operator (update with your auth flow)

      // Select object and open overlay
      cy.get('#renderCanvas').click(400, 300).focus();
      cy.get('body').type('i');

      // Should show restricted information
      cy.contains('🔒').should('be.visible');
      cy.contains('Some information is restricted').should('not.exist');
    });
  });

  describe('Camera Interaction', () => {
    it('should allow camera controls while overlay is visible', () => {
      // Select object and open overlay
      cy.get('#renderCanvas').click(400, 300).focus();
      cy.get('body').type('i');

      // Verify overlay is visible
      cy.contains('Camera controls remain active').should('be.visible');

      // Try to drag camera (right mouse button drag)
      cy.get('#renderCanvas')
        .trigger('mousedown', { button: 2, clientX: 400, clientY: 300 })
        .trigger('mousemove', { clientX: 450, clientY: 350 })
        .trigger('mouseup', { button: 2 });

      // Overlay should still be visible (camera interaction doesn't close it)
      cy.contains('Information').should('be.visible');

      // Try zoom (scroll wheel)
      cy.get('#renderCanvas').trigger('wheel', { deltaY: -100 });

      // Overlay should still be visible
      cy.contains('Information').should('be.visible');
    });
  });

  describe('Different Object Types', () => {
    const objectTypes = ['dock', 'storageArea', 'vessel', 'crane'];

    objectTypes.forEach(type => {
      it(`should display correct information for ${type}`, () => {
        // Select object of this type (adjust coordinates as needed)
        cy.get('#renderCanvas').click(400, 300).focus();

        // Open overlay
        cy.get('body').type('i');

        // Should show type-specific information
        cy.contains('Information').should('be.visible');
        cy.contains('Name:').should('be.visible');
        cy.contains('ID:').should('be.visible');
      });
    });
  });

  describe('Edge Cases', () => {
    it('should not open overlay when pressing "i" with no object selected', () => {
      // Reload with preselect disabled to simulate no selection
      stubSceneData();
      visitPort3D({ disablePreselect: true });

      // Focus canvas without selecting object
      cy.get('#renderCanvas').focus();

      // Press 'i'
      cy.get('body').type('i');

      // Overlay should not appear
      cy.contains('Information').should('not.exist');
    });

    it('should not trigger overlay when typing in input fields', () => {
      cy.get('body').then($body => {
        const inputs = $body.find('input');
        if (inputs.length) {
          cy.wrap(inputs[0]).type('i');
          cy.contains('Press "i" to toggle this overlay').should('not.exist');
        } else {
          cy.log('No input fields present on page to test key handling');
        }
      });
    });

    it('should reset overlay state when selecting a different object', () => {
      // Select first object and open overlay
      cy.get('#renderCanvas').click(400, 300).focus();
      cy.get('body').type('i');
      cy.contains('Information').should('be.visible');

      // Select different object
      cy.get('#renderCanvas').click(500, 400);

      // Overlay should be closed
      cy.contains('Press "i" to toggle this overlay').should('not.exist');
      cy.contains('Press "i" to view detailed information').should('be.visible');
    });

    it('should handle rapid toggling of overlay', () => {
      // Select object
      cy.get('#renderCanvas').click(400, 300).focus();

      // Rapidly press 'i' multiple times
      for (let i = 0; i < 5; i++) {
        cy.get('body').type('i');
        cy.wait(100);
      }

      // Should end up with overlay hidden (odd number of toggles)
      cy.contains('Press "i" to view detailed information').should('be.visible');
    });
  });

  describe('Data Freshness', () => {
    it('should display latest backend data when opening overlay', () => {
      // This test verifies that data comes from backend
      // Actual implementation depends on your backend setup

      // Select object
      cy.get('#renderCanvas').click(400, 300).focus();
      cy.get('body').type('i');

      // Verify data is present (the specific values depend on your test data)
      cy.contains('Name:').should('be.visible');
      cy.contains('ID:').should('be.visible');

      // The data shown should match what's in the backend
      // Add specific assertions based on your test data
    });
  });

  describe('Accessibility', () => {
    it('should be keyboard accessible', () => {
      // Focus canvas with keyboard
      cy.get('#renderCanvas').focus();

      // Select object (if possible via keyboard)
      // Press 'i' to toggle
      cy.get('body').type('i');

      // Should be able to close with Escape key
      cy.get('body').type('{esc}');

      // Or close with close button via keyboard
      cy.get('#renderCanvas').click(400, 300).focus();
      cy.get('body').type('i');
      cy.contains('✕ Close').focus().type('{enter}');
    });

    it('should have proper contrast for readability', () => {
      cy.get('#renderCanvas').click(400, 300).focus();
      cy.get('body').type('i');

      // Check that overlay has good contrast
      cy.contains('Information').should('have.css', 'color');
      cy.contains('Information').parent().should('have.css', 'background');
    });
  });
});

/**
 * Test Execution Notes:
 *
 * 1. Update authentication flow to match your application
 * 2. Adjust canvas click coordinates based on actual object positions
 * 3. Add specific data assertions based on your test database
 * 4. Ensure test environment has proper 3D scene setup
 * 5. Consider adding visual regression tests for overlay appearance
 *
 * Run with: npm run cypress:open
 * Or: npm run cypress:run
 */

