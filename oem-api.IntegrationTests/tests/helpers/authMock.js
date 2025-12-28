import express from 'express';
import { SignJWT, generateKeyPair, exportJWK } from 'jose';
import getPort from 'get-port';

export async function startMockAuthServer() {
  const { publicKey, privateKey } = await generateKeyPair('RS256');
  const port = await getPort({ port: 0 });
  const issuer = `http://localhost:${port}/realms/absantee`;
  const kid = 'test-key';

  // Build JWKS response
  const jwk = await exportJWK(publicKey);
  jwk.use = 'sig';
  jwk.kid = kid;

  const app = express();
  app.get('/realms/absantee/protocol/openid-connect/certs', (_req, res) => {
    res.json({ keys: [jwk] });
  });

  const server = app.listen(port);

  const signToken = async (roles = []) => {
    const now = Math.floor(Date.now() / 1000);
    return new SignJWT({
      realm_access: { roles },
      resource_access: { account: { roles } },
      scope: 'openid profile email',
    })
      .setProtectedHeader({ alg: 'RS256', kid })
      .setIssuer(issuer)
      .setAudience('absantee-frontend')
      .setSubject('user-123')
      .setIssuedAt(now)
      .setExpirationTime(now + 60 * 10)
      .sign(privateKey);
  };

  return { issuer, close: () => server.close(), signToken };
}
