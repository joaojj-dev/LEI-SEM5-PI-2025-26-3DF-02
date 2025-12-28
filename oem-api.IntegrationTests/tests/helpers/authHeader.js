export const authHeader = (roles = []) => {
  const token = process.env.OEM_TOKEN || process.env.CYPRESS_OEM_TOKEN || '';
  const headers = { Authorization: token };
  if (process.env.TEST_BYPASS_AUTH === 'true' && roles.length) {
    headers['x-test-user'] = JSON.stringify({ roles });
  }
  return headers;
};
