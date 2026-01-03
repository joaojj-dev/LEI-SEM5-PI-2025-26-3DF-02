import jwt from 'jsonwebtoken';
import jwksRsa from 'jwks-rsa';
import { config } from '../config.js';

const issuerList = Array.isArray(config.keycloak.issuers) && config.keycloak.issuers.length
  ? config.keycloak.issuers
  : [(config.keycloak.issuer || '').replace(/\/$/, '')].filter(Boolean);

// Lazy-load JWKS clients
const jwksClients = {};

function getClient(issuer) {
  if (!jwksClients[issuer]) {
    jwksClients[issuer] = jwksRsa({
      cache: true,
      cacheMaxEntries: 5,
      cacheMaxAge: 10 * 60 * 1000,
      jwksUri: `${issuer}/protocol/openid-connect/certs`
    });
  }
  return jwksClients[issuer];
}

function getSigningKeyForIssuer(issuer, header, callback) {
  const client = getClient(issuer);
  client.getSigningKey(header.kid, (err, key) => {
    if (err) return callback(err);
    const signingKey = key.getPublicKey();
    callback(null, signingKey);
  });
}

export function verifyToken(req, res, next) {
  // Test bypass: allow injecting a user via header when enabled
  if (process.env.TEST_BYPASS_AUTH === 'true' && req.headers['x-test-user']) {
    try {
      req.user = JSON.parse(req.headers['x-test-user'].toString());
      return next();
    } catch {
      // fall through
    }
  }

  const authHeader = req.headers.authorization || req.headers.Authorization;
  if (!authHeader || !authHeader.toString().startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Missing Authorization header' });
  }

  const token = authHeader.toString().slice('Bearer '.length).trim();

  // Decode unverified to select the correct issuer/JWKS
  const decodedUnverified = jwt.decode(token, { complete: true });
  const tokenIssuer = decodedUnverified?.payload?.iss?.replace(/\/$/, '');
  // Use configured issuer for JWKS (reachable from the API), allow token issuer for validation
  const jwksIssuer = issuerList[0];
  const allowedIssuers = [
    ...(tokenIssuer ? [tokenIssuer] : []),
    ...issuerList
  ];
  const allowedAudiences = Array.isArray(config.keycloak.audiences) && config.keycloak.audiences.length
    ? config.keycloak.audiences
    : undefined;

  jwt.verify(
    token,
    (header, callback) => getSigningKeyForIssuer(jwksIssuer, header, callback),
    {
      algorithms: ['RS256'],
      issuer: allowedIssuers,
      audience: allowedAudiences
    },
    (err, decoded) => {
      if (err) {
        return res.status(401).json({ message: 'Invalid or expired token', error: err.message });
      }

      const realmRoles = decoded?.realm_access?.roles || [];
      const clientRoles = [];
      if (decoded?.resource_access) {
        Object.values(decoded.resource_access).forEach(access => {
          if (Array.isArray(access?.roles)) {
            clientRoles.push(...access.roles);
          }
        });
      }

      const combinedRoles = Array.from(new Set([...realmRoles, ...clientRoles]));
      const normalizedRoles = combinedRoles.map(r => r.toString().toLowerCase());

      req.user = {
        ...decoded,
        roles: normalizedRoles,
        rawRoles: combinedRoles
      };
      next();
    }
  );
}

export function requireRole(allowedRoles = []) {
  const normalizedAllowed = allowedRoles.map(r => r.toLowerCase());
  return (req, res, next) => {
    const roles = req.user?.roles || [];
    if (!Array.isArray(roles)) {
      console.error('DEBUG: roles is not an array:', roles, 'req.user:', req.user);
      return res.status(500).json({ message: 'Internal Server Error: roles is not an array' });
    }
    const hasRole = roles.some(r => normalizedAllowed.includes(r));
    if (!hasRole) {
      return res.status(403).json({ message: 'Forbidden: insufficient role' });
    }
    next();
  };
}
