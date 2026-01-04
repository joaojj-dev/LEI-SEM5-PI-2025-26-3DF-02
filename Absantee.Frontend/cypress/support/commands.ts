type RoleSeed = {
  role: string;
  permissions: string[];
};

const applyAuthSeed = (win: Window, seed: RoleSeed) => {
  win.sessionStorage.setItem('cypressE2E', 'true');
  win.sessionStorage.setItem(
    'cypressUserRole',
    JSON.stringify({
      userId: 1,
      externalId: 'ext',
      email: 'user@test.com',
      role: seed.role,
      isActive: true,
      permissions: seed.permissions
    })
  );
  win.localStorage.setItem('cypressE2E', 'true');
  win.localStorage.setItem(
    'cypressUserRole',
    JSON.stringify({
      userId: 1,
      externalId: 'ext',
      email: 'user@test.com',
      role: seed.role,
      isActive: true,
      permissions: seed.permissions
    })
  );
  const expiresAt = Date.now() + 60 * 60 * 1000;
  win.localStorage.setItem('access_token', 'dummy-token');
  win.localStorage.setItem('id_token', 'dummy-id');
  win.localStorage.setItem('expires_at', expiresAt.toString());
};

let currentRoleSeed: RoleSeed | null = null;
let seedListenerReady = false;

const ensureSeedListener = () => {
  if (seedListenerReady) return;
  Cypress.on('window:before:load', (win) => {
    if (currentRoleSeed) {
      applyAuthSeed(win, currentRoleSeed);
    }
  });
  Cypress.on('test:before:run', () => {
    currentRoleSeed = null;
  });
  seedListenerReady = true;
};

declare global {
  namespace Cypress {
    interface Chainable {
      /**
       * Simulate an authenticated user by stubbing tokens and intercepting the /api/user/role call.
       * @param role internal app role (e.g., 'Admin', 'User')
       * @param permissions array of permission strings
      */
      loginAs(role: string, permissions?: string[]): Chainable<void>;
      /**
       * Fetches an API bearer token. If CYPRESS_OEM_TOKEN/OEM_TOKEN is already set,
       * it is reused. Otherwise, a Keycloak token is requested using CYPRESS_KC_* envs.
       */
      getApiToken(): Chainable<string>;
    }
  }
}

Cypress.Commands.add('loginAs', (role: string, permissions: string[] = []) => {
  ensureSeedListener();
  const seed: RoleSeed = { role, permissions };
  currentRoleSeed = seed;

  // Stub role call
  cy.intercept('GET', '**/api/user/role', {
    statusCode: 200,
    body: {
      userId: 1,
      externalId: 'ext',
      email: 'user@test.com',
      role,
      isActive: true,
      permissions
    }
  }).as('getUserRole');

  cy.intercept('GET', '**/api/vessel-type*', {
    statusCode: 200,
    body: []
  }).as('getVesselTypes');

  cy.intercept('GET', '**/api/privacy-policy/status', {
    statusCode: 200,
    body: {
      currentVersion: '1.0',
      publishedAt: new Date().toISOString(),
      requiresAcknowledgement: false
    }
  }).as('getPrivacyStatus');

  // Seed tokens so angular-oauth2-oidc considers the user authenticated
  cy.visit('/', {
    onBeforeLoad(win) {
      applyAuthSeed(win, seed);
    }
  });

  // Do not hard-fail if the app doesn't call /api/user/role in this flow.
});

Cypress.Commands.add('getApiToken', () => {
  const existing =
    (Cypress.env('OEM_TOKEN') as string | undefined) ||
    (Cypress.env('CYPRESS_OEM_TOKEN') as string | undefined);

  if (existing) {
    return cy.wrap(existing);
  }

  const kcUrl =
    (Cypress.env('CYPRESS_KC_URL') as string | undefined) ||
    (Cypress.env('KC_URL') as string | undefined) ||
    'http://localhost:8080';
  const realm =
    (Cypress.env('CYPRESS_KC_REALM') as string | undefined) ||
    (Cypress.env('KC_REALM') as string | undefined) ||
    'absantee';
  const clientId =
    (Cypress.env('CYPRESS_KC_CLIENT') as string | undefined) ||
    (Cypress.env('KC_CLIENT') as string | undefined) ||
    'absantee-frontend';
  const clientSecret =
    (Cypress.env('CYPRESS_KC_CLIENT_SECRET') as string | undefined) ||
    (Cypress.env('KC_CLIENT_SECRET') as string | undefined);
  const username =
    (Cypress.env('CYPRESS_KC_USER') as string | undefined) ||
    (Cypress.env('KC_USER') as string | undefined) ||
    'admin';
  const password =
    (Cypress.env('CYPRESS_KC_PASS') as string | undefined) ||
    (Cypress.env('KC_PASS') as string | undefined) ||
    'ChangeMe123!';

  if (!kcUrl || !clientId || !username || !password) {
    throw new Error(
      'Missing API token and Keycloak env vars (CYPRESS_KC_URL, CYPRESS_KC_REALM, CYPRESS_KC_CLIENT, CYPRESS_KC_USER, CYPRESS_KC_PASS).',
    );
  }

  return cy
    .request({
      method: 'POST',
      url: `${kcUrl}/realms/${realm}/protocol/openid-connect/token`,
      form: true,
      body: {
        grant_type: 'password',
        client_id: clientId,
        client_secret: clientSecret,
        username,
        password,
      },
      failOnStatusCode: false,
    })
    .then((res) => {
      expect(res.status, `token request failed: ${res.status}`).to.eq(200);
      const token = `Bearer ${res.body.access_token}`;
      Cypress.env('OEM_TOKEN', token);
      Cypress.env('CYPRESS_OEM_TOKEN', token);
      return token;
    });
});

export {};
