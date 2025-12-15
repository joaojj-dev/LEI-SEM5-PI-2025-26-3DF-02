# OEM API (Node + Express)

Node.js rewrite of the OEM module that replaces the previous ASP.NET Core service. It exposes the same REST surface the Angular frontend expects on port `5010` and stores data in MongoDB.

## Configuration

Environment variables (see `docker-compose.yml` for defaults):

- `PORT`: HTTP port (default `5010`).
- `MONGO_URL`: MongoDB connection string (default `mongodb://localhost:27017/oem`).
- `VESSEL_VISIT_API_URL`: Base URL for the upstream Vessel Visit Notification API (default `http://localhost:5005/api/VesselVisitNotification`).
- `PLANNING_API_URL`: Base URL for the planning compute API (default `http://localhost:5003/api/planning/compute`).
- `CORS_ALLOWED_ORIGINS`: Comma-separated list of origins allowed by CORS (default `*`).

## Run locally

```bash
cd oem-api
npm install
npm start
```

MongoDB must be running locally (e.g., `docker run -p 27017:27017 mongo:6`) or update `MONGO_URL` accordingly.
