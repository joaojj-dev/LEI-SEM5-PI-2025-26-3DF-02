Quick Production Deploy Guide for Absantee

This file explains a simple deployment flow using Docker Compose + Traefik and a CI/CD pipeline (GitHub Actions example included).

Prerequisites on server
- Ubuntu LTS (20.04/22.04)
- Docker + Docker Compose plugin
- Domain names configured and DNS pointed to the server
- SSH access + user for deployment

Files created in this repo
- `docker-compose.prod.yml` - production compose file (Traefik reverse-proxy + services)
- `.env.example` - example env file for production variables
- `scripts/run-migrations.sh` - helper script to run EF migrations on the server
- `.github/workflows/deploy.yml` - CI workflow that builds, pushes images and deploys via SSH

Basic deploy steps (manual)
1. Copy `.env.example` to `.env` and fill in real values (on the server) in `/srv/absantee`.

2. Pull the repository on the server, or copy the docker-compose and env files to `/srv/absantee`.

3. Log in to Docker Hub on the server (or configure registry credentials) if you're pulling private images.

4. Start required infra (DB and Keycloak) and wait for health:

```bash
cd /srv/absantee
docker-compose --env-file .env up -d postgres keycloak
# wait for postgres healthy and keycloak to finish importing realm
docker-compose ps
```

5. Run database migrations once (important):
```bash
./scripts/run-migrations.sh
```

6. Start the rest of services:
```bash
docker-compose --env-file .env up -d backend planning-api frontend traefik
```

CI/CD (simplified)
- The included GitHub Actions workflow builds images, pushes them to Docker Hub, then connects to the server via SSH and runs `docker-compose pull && docker-compose up -d` and migrations.
- Add secrets to GitHub: `DOCKERHUB_USER`, `DOCKERHUB_TOKEN`, `SERVER_HOST`, `SERVER_USER`, `SERVER_SSH_KEY`.

Rollback
- Tag a previous image and update the `.env` tags (or edit `docker-compose.prod.yml`) then `docker-compose pull && docker-compose up -d`.

Backups
- Use `pg_dump` inside the postgres container to create backups. Store them off-server or on S3.

Notes
- Use Traefik labels in `docker-compose.prod.yml` to expose services via host names and TLS.
- Consider automating more steps and adding monitoring.

If you want I can:
- Generate a `docker-compose.override.yml` for staging
- Create a small script to rotate backups to S3
- Adapt the Traefik setup to use Cloudflare DNS for ACME (DNS-01) if necessary


