// Decodes the JWT payload so downstream code can enforce role-based rules

export function extractUserFromToken(req, _res, next) {
  const authHeader = req.headers.authorization || req.headers.Authorization;
  if (!authHeader || !authHeader.toString().startsWith('Bearer ')) {
    return next();
  }

  const token = authHeader.toString().slice('Bearer '.length).trim();
  const parts = token.split('.');
  if (parts.length !== 3) {
    return next();
  }

  try {
    const payloadJson = Buffer.from(parts[1], 'base64').toString('utf8');
    const payload = JSON.parse(payloadJson);

    // Normalise roles for convenience
    const realmRoles = payload.realm_access?.roles || [];
    const resourceRoles = payload.resource_access?.account?.roles || [];
    const directRoles = payload.roles || [];
    const combinedRoles = [...new Set([...realmRoles, ...resourceRoles, ...directRoles])];

    req.user = {
      ...payload,
      roles: combinedRoles
    };
  } catch (err) {
    // If token can't be decoded, continue without user context
    console.warn('Failed to decode JWT payload:', err.message);
  }

  next();
}
