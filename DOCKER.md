# Docker Deployment Guide

This guide explains how to build, run, and deploy the Public Records API using Docker.

## Prerequisites

- Docker Engine 20.10+ or Docker Desktop
- Docker Compose (optional, for easier orchestration)

## Quick Start

### Option 1: Using Docker Compose (Recommended)

```bash
# Start the service
docker-compose up -d

# View logs
docker-compose logs -f

# Stop the service
docker-compose down
```

The API will be available at `http://localhost:4000`

### Option 2: Using Docker CLI

```bash
# Build the image
docker build -t public-records-api:latest .

# Run the container
docker run -d \
  --name public-records-api \
  -p 4000:4000 \
  -e MODE=mock \
  -e LOG_LEVEL=info \
  public-records-api:latest

# View logs
docker logs -f public-records-api

# Stop the container
docker stop public-records-api
docker rm public-records-api
```

## Environment Variables

Configure the application using environment variables:

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `4000` |
| `MODE` | Operation mode (`mock` or `live`) | `mock` |
| `LOG_LEVEL` | Logging level (`error`, `warn`, `info`, `http`, `debug`) | `info` |
| `ALLOWED_ORIGINS` | Comma-separated CORS origins | Empty |
| `PORTAL_URL` | Court portal URL (for live mode) | `https://portal.scscourt.org` |
| `COURT_LOCATION` | Court location name | `Santa Clara County Superior Court` |
| `REQUEST_SIZE_LIMIT` | Maximum request body size | `10mb` |
| `RATE_LIMIT_WINDOW_MS` | Rate limit time window in milliseconds | `900000` (15 minutes) |
| `RATE_LIMIT_MAX_REQUESTS` | Maximum requests per window for general API | `100` |
| `SEARCH_RATE_LIMIT_MAX_REQUESTS` | Maximum requests per window for search endpoint | `50` |

### Setting Environment Variables

**With Docker Compose:**
Create a `.env` file in the project root:

```bash
# Server Configuration
PORT=4000

# Application Mode
MODE=mock

# Logging
LOG_LEVEL=info

# CORS Configuration
ALLOWED_ORIGINS=http://localhost:3000

# Court Portal Configuration (optional)
PORTAL_URL=https://portal.scscourt.org
COURT_LOCATION=Santa Clara County Superior Court

# Request Configuration (optional)
REQUEST_SIZE_LIMIT=10mb

# Rate Limiting Configuration (optional)
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
SEARCH_RATE_LIMIT_MAX_REQUESTS=50
```

Then run:
```bash
docker-compose up -d
```

**With Docker CLI:**
```bash
docker run -d \
  --name public-records-api \
  -p 4000:4000 \
  -e PORT=4000 \
  -e MODE=mock \
  -e LOG_LEVEL=info \
  -e ALLOWED_ORIGINS=http://localhost:3000 \
  public-records-api:latest
```

## Multi-Stage Build

The Dockerfile uses a multi-stage build for optimization:

- **Stage 1 (Builder):** Installs all dependencies and builds TypeScript
- **Stage 2 (Production):** Copies only production dependencies and built files

Benefits:
- Smaller final image size (~150MB vs ~400MB)
- No development dependencies in production
- Faster deployments

## Security Features

- Runs as non-root user (`nodejs:1001`)
- Only production dependencies included
- Health check endpoint configured
- Minimal Alpine-based image

## Health Checks

The container includes a health check that pings `/api/health` every 30 seconds:

```bash
# Check container health status
docker ps

# View health check logs
docker inspect --format='{{json .State.Health}}' public-records-api | jq
```

## Volume Mounts (Optional)

You can mount the fixtures directory to update test data without rebuilding:

```bash
docker run -d \
  --name public-records-api \
  -p 4000:4000 \
  -v $(pwd)/fixtures:/app/fixtures:ro \
  public-records-api:latest
```

## Troubleshooting

### View Container Logs

```bash
# Docker Compose
docker-compose logs -f

# Docker CLI
docker logs -f public-records-api
```

### Access Container Shell

```bash
# Docker Compose
docker-compose exec api sh

# Docker CLI
docker exec -it public-records-api sh
```

### Check Health Status

```bash
# Test health endpoint
curl http://localhost:4000/api/health
```

### Rebuild Image

```bash
# Docker Compose
docker-compose build --no-cache

# Docker CLI
docker build --no-cache -t public-records-api:latest .
```

## Production Deployment

### Cloud Platforms

**AWS ECS/Fargate:**
```bash
# Tag for ECR
docker tag public-records-api:latest <account-id>.dkr.ecr.<region>.amazonaws.com/public-records-api:latest

# Push to ECR
docker push <account-id>.dkr.ecr.<region>.amazonaws.com/public-records-api:latest
```

**Google Cloud Run:**
```bash
# Tag for GCR
docker tag public-records-api:latest gcr.io/<project-id>/public-records-api:latest

# Push to GCR
docker push gcr.io/<project-id>/public-records-api:latest
```

**Azure Container Instances:**
```bash
# Tag for ACR
docker tag public-records-api:latest <registry-name>.azurecr.io/public-records-api:latest

# Push to ACR
docker push <registry-name>.azurecr.io/public-records-api:latest
```

### Kubernetes Deployment

Example `deployment.yaml`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: public-records-api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: public-records-api
  template:
    metadata:
      labels:
        app: public-records-api
    spec:
      containers:
      - name: api
        image: public-records-api:latest
        ports:
        - containerPort: 4000
        env:
        - name: PORT
          value: "4000"
        - name: MODE
          value: "mock"
        - name: LOG_LEVEL
          value: "info"
        livenessProbe:
          httpGet:
            path: /api/health
            port: 4000
          initialDelaySeconds: 10
          periodSeconds: 30
        readinessProbe:
          httpGet:
            path: /api/health
            port: 4000
          initialDelaySeconds: 5
          periodSeconds: 10
```

## Performance Optimization

### Image Size

```bash
# Check image size
docker images public-records-api:latest

# Analyze layers
docker history public-records-api:latest
```

### Resource Limits

```bash
# Run with memory and CPU limits
docker run -d \
  --name public-records-api \
  -p 4000:4000 \
  --memory="512m" \
  --cpus="1.0" \
  public-records-api:latest
```

## Monitoring

### Container Stats

```bash
# Real-time stats
docker stats public-records-api

# One-time snapshot
docker stats --no-stream public-records-api
```

### Log Aggregation

```bash
# Export logs
docker logs public-records-api > api-logs.txt

# Follow with timestamp
docker logs -f --timestamps public-records-api
```

## Cleanup

```bash
# Stop and remove container
docker stop public-records-api
docker rm public-records-api

# Remove image
docker rmi public-records-api:latest

# Clean up all unused resources
docker system prune -a
```

