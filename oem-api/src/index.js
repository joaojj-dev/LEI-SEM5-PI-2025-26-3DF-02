import express from 'express';
import morgan from 'morgan';
import cors from 'cors';
import { connectDb } from './db.js';
import { config } from './config.js';
import operationPlansRouter from './routes/operationPlans.js';
import vesselVisitRouter from './routes/vesselVisitNotifications.js';
import vesselVisitExecutionsRouter from './routes/vesselVisitExecutions.js';
import incidentTypesRouter from './routes/incidentTypes.js';
import incidentsRouter from './routes/incidents.js';
import resourceUtilizationRouter from './routes/resourceUtilization.js';
import complementaryTasksRouter from './routes/complementaryTasks.js';
import complementaryTaskCategoriesRouter from './routes/complementaryTaskCategories.js';

async function bootstrap() {
  await connectDb();

  const app = express();
  app.use(express.json({ limit: '2mb' }));
  app.use(morgan('dev'));
  app.use(cors({ origin: parseAllowedOrigins(config.allowedOrigins) }));

  app.get('/health', (_req, res) => {
    res.json({ status: 'healthy', service: 'OEM API (Node)', timestamp: new Date().toISOString() });
  });

  app.use('/api/operation-plans', operationPlansRouter);
  app.use('/api/vessel-visit-notifications', vesselVisitRouter);
  app.use('/api/vessel-visit-executions', vesselVisitExecutionsRouter);
  app.use('/api/incident-types', incidentTypesRouter);
  app.use('/api/incidents', incidentsRouter);
  app.use('/api/resource-utilization', resourceUtilizationRouter);
  app.use('/api/complementary-tasks', complementaryTasksRouter);
  app.use('/api/complementary-task-categories', complementaryTaskCategoriesRouter);

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ message: 'Unexpected server error', error: err.message });
  });

  app.listen(config.port, () => {
    console.log(`OEM API (Node) listening on ${config.port}`);
  });
}

function parseAllowedOrigins(value) {
  if (!value || value === '*') return '*';
  return value.split(',').map(v => v.trim()).filter(Boolean);
}

bootstrap().catch(err => {
  console.error('Failed to start OEM API', err);
  process.exit(1);
});
