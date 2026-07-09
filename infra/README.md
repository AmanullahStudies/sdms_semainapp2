# Infrastructure & Docker Configuration

This folder contains the Docker and infrastructure configuration for the SEmainApp project.

## Structure

- **docker-compose.yml** - Orchestrates all services (web, phone, server, database)
- **.dockerignore** - Files to exclude from Docker builds

## Services

### Web (Next.js)
- Port: 3000
- Dockerfile: `apps/web/Dockerfile`
- Service name: `semainapp-web`

### Phone (Capacitor)
- Port: 8000
- Dockerfile: `apps/phone/Dockerfile`
- Service name: `semainapp-phone`

### Server (Backend API)
- Port: 3001
- Dockerfile: `Dockerfile.server` (create in root)
- Service name: `semainapp-server`

### Database (PostgreSQL)
- Port: 5432
- Image: postgres:15-alpine
- Default user: postgres
- Default password: postgres (change in production!)

## Quick Start

```bash
# Build and start all services
docker-compose -f infra/docker-compose.yml up --build

# Build only
docker-compose -f infra/docker-compose.yml build

# Stop services
docker-compose -f infra/docker-compose.yml down

# View logs
docker-compose -f infra/docker-compose.yml logs -f
```

## Environment Variables

Configure environment variables via:
1. `.env` file in root directory
2. Docker compose `.env` file
3. Service-specific environment files

## Notes

- All services are connected via `semainapp-network` bridge network
- Database volume `db-data` persists PostgreSQL data
- Services have restart policy: `unless-stopped`
- You'll need to create `Dockerfile.server` in the root directory for the backend API
