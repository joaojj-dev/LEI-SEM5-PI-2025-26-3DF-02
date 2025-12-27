import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: process.env.PORT || 5010,
  mongoUrl: process.env.MONGO_URL || 'mongodb://localhost:27017/oem',
  vesselVisitApi: (process.env.VESSEL_VISIT_API_URL || 'http://localhost:5005/api/VesselVisitNotification').replace(/\/$/, ''),
  planningApi: (process.env.PLANNING_API_URL || 'http://localhost:5003/api/planning/compute').replace(/\/$/, ''),
  allowedOrigins: process.env.CORS_ALLOWED_ORIGINS || '*',
  keycloak: {
    issuers: (process.env.KEYCLOAK_ISSUER || 'http://localhost:8080/realms/absantee')
      .split(',')
      .map(v => v.trim().replace(/\/$/, ''))
      .filter(Boolean),
    audiences: (process.env.KEYCLOAK_AUDIENCE || 'absantee-frontend')
      .split(',')
      .map(v => v.trim())
      .filter(Boolean)
  }
};
