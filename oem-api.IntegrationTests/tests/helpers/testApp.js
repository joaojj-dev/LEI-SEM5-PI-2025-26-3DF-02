import express from 'express';
import morgan from 'morgan';
import cors from 'cors';
import { connectDb } from '../../../oem-api/src/db.js';
import { config } from '../../../oem-api/src/config.js';
import operationPlansRouter from '../../../oem-api/src/routes/operationPlans.js';
import vesselVisitRouter from '../../../oem-api/src/routes/vesselVisitNotifications.js';
import vesselVisitExecutionsRouter from '../../../oem-api/src/routes/vesselVisitExecutions.js';
import incidentTypesRouter from '../../../oem-api/src/routes/incidentTypes.js';

export async function buildTestApp({ mongoUri, issuer } = {}) {
  if (mongoUri) {
    config.mongoUrl = mongoUri;
  }
  if (issuer) {
    config.keycloak.issuers = [issuer];
    config.keycloak.audiences = ['absantee-frontend'];
  }

  await connectDb();

  const app = express();
  app.use(express.json({ limit: '2mb' }));
  app.use(morgan('dev'));
  app.use(cors({ origin: '*' }));

  app.get('/health', (_req, res) => res.json({ status: 'healthy' }));

  app.use('/api/operation-plans', operationPlansRouter);
  app.use('/api/vessel-visit-notifications', vesselVisitRouter);
  app.use('/api/vessel-visit-executions', vesselVisitExecutionsRouter);
  app.use('/api/incident-types', incidentTypesRouter);

  return app;
}
