export const authHeader = (roles = []) => {
  const token = process.env.OEM_TOKEN || process.env.CYPRESS_OEM_TOKEN || '';
  const headers = { Authorization: token };
  if (process.env.TEST_BYPASS_AUTH === 'true' && roles.length) {
    const rolesArray = Array.isArray(roles) ? roles : [roles];
    headers['x-test-user'] = JSON.stringify({ roles: rolesArray });
  }
  return headers;
};
