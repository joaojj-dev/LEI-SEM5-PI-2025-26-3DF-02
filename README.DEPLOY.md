﻿# Quick Production Deploy Guide for Absantee

This file explains the deployment flow using Docker Compose on a Debian VM.

## Prerequisites on VM
- Debian/Ubuntu Linux
- Docker + Docker Compose plugin installed
- User `github` configured with sudo access
- SSH access configured for GitHub Actions self-hosted runner

## Files needed
- `docker-compose.prod.yml` - production compose file
- `.env` - environment variables file (copy from `.env.production.example`)
- `keycloak-config/absantee-realm.json` - Keycloak realm configuration

## Setup on VM (First Time Only)

### 1. Create deployment directory
```bash
sudo mkdir -p /home/github/deploy/absantee
sudo chown -R github:github /home/github/deploy/absantee
```

### 2. Copy configuration files
```bash
cd /home/github/deploy/absantee
# Copy docker-compose.prod.yml from repo
# Copy or create .env file with your production values
```

### 3. Create .env file
```bash
cp .env.production.example .env
# Edit .env with your actual passwords and configuration
nano .env
```

Example `.env` contents:
```env
POSTGRES_USER=absantee
POSTGRES_PASSWORD=your_secure_password
POSTGRES_DB=absantee_db
KEYCLOAK_ADMIN=admin
KEYCLOAK_ADMIN_PASSWORD=your_keycloak_password
KEYCLOAK_URL=http://10.9.10.31:8080
```

## Manual Deployment Process

### On VM - Clean up old containers and images
```bash
cd /home/github/deploy/absantee
sudo -u github docker compose -f docker-compose.prod.yml down
# As root user
sudo docker system prune -af
sudo docker builder prune -af
```

### On your PC - Build and push images
```bash
cd /mnt/c/Users/jonny/IdeaProjects/LAPR5

# Build and push backend
docker build -t joaomilhomens/absantee-backend:latest -f WebApi/Dockerfile .
docker push joaomilhomens/absantee-backend:latest

# Build and push planning API
docker build -t joaomilhomens/absantee-planning-api:latest -f Planning.WebApi/Dockerfile .
docker push joaomilhomens/absantee-planning-api:latest

# Build and push frontend
cd Absantee.Frontend
docker build -t joaomilhomens/absantee-frontend:latest .
docker push joaomilhomens/absantee-frontend:latest
cd ..
```

### On VM - Pull and start containers
```bash
cd /home/github/deploy/absantee
sudo -u github docker compose -f docker-compose.prod.yml pull
sudo -u github docker compose -f docker-compose.prod.yml up -d
```

### Check status
```bash
sudo -u github docker compose -f docker-compose.prod.yml ps
sudo -u github docker compose -f docker-compose.prod.yml logs -f
```

## Automated Deployment (GitHub Actions)

The workflow automatically:
1. Runs tests (Domain + Integration)
2. Builds Docker images
3. Pushes images to Docker Hub (joaomilhomens)
4. Deploys to VM using self-hosted runner

### Required GitHub Secrets
- `DOCKERHUB_USERNAME` - Your Docker Hub username (joaomilhomens)
- `DOCKERHUB_TOKEN` - Docker Hub access token

### Triggering Deployment
- Push to `main` or `TestBranch` triggers automatic deployment
- Manual trigger via GitHub Actions UI (workflow_dispatch)
- Scheduled nightly at 3 AM UTC

## Troubleshooting

### Check container logs
```bash
cd /home/github/deploy/absantee
sudo -u github docker compose -f docker-compose.prod.yml logs backend
sudo -u github docker compose -f docker-compose.prod.yml logs planning-api
sudo -u github docker compose -f docker-compose.prod.yml logs frontend
```

### Restart a specific service
```bash
sudo -u github docker compose -f docker-compose.prod.yml restart backend
```

### Check disk space (important!)
```bash
df -h
docker system df
```

### Clean up unused Docker resources
```bash
sudo docker system prune -af
sudo docker builder prune -af
```

## Services and Ports
- **Frontend**: http://10.9.10.31:4200
- **Backend**: http://10.9.10.31:5005
- **Planning API**: http://10.9.10.31:5003
- **Keycloak**: http://10.9.10.31:8080
- **PostgreSQL**: localhost:5432 (not exposed externally)

Notes
- Use Traefik labels in `docker-compose.prod.yml` to expose services via host names and TLS.
- Consider automating more steps and adding monitoring.

If you want I can:
- Generate a `docker-compose.override.yml` for staging
- Create a small script to rotate backups to S3
- Adapt the Traefik setup to use Cloudflare DNS for ACME (DNS-01) if necessary


