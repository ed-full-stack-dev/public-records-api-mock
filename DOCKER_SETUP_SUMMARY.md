# Docker Setup Summary


**New Files:**
- `Dockerfile` - Multi-stage build for production
- `.dockerignore` - Keeps the build context clean
- `docker-compose.yml` - One-command setup
- `DOCKER.md` - Full deployment guide

## Image Details

Using `node:20-alpine` as the base, the final image is about 177MB. I went with a multi-stage build:

1. **Builder stage** (~400MB) - Installs everything and compiles TypeScript
2. **Production stage** (~177MB) - Only copies what's needed to run

The container runs as a non-root user (nodejs:1001)  and includes a health check on `/api/health`.

## Testing


**API Tests:**
```bash
# John Smith search - found 3 cases
curl -X POST http://localhost:4000/api/search \
  -H "Content-Type: application/json" \
  -d '{"firstName":"John","lastName":"Smith"}'

# Jose Garcia search - found 100 cases  
curl -X POST http://localhost:4000/api/search \
  -H "Content-Type: application/json" \
  -d '{"firstName":"Jose","lastName":"Garcia"}'

# Health check
curl http://localhost:4000/api/health
# Returns: {"ok":true,"service":"server","ts":"..."}
```

**Docker Compose** run `docker-compose up -d`.

## Quick Start

The easiest way to run it:

```bash
docker-compose up -d
```

Or if you prefer docker directly:

```bash
docker build -t public-records-api:latest .
docker run -d -p 4000:4000 -e MODE=mock public-records-api:latest
```

Check logs:
```bash
docker-compose logs -f
# or
docker logs -f public-records-api
```

Stop everything:
```bash
docker-compose down
```

## Deployment

The image is ready for any platform that runs Docker:
- AWS ECS/Fargate
- Google Cloud Run
- Azure Container Instances
- Kubernetes
- DigitalOcean, Heroku, etc.

See `DOCKER.md` for specific deployment examples.

## Notes

The container includes health checks and can be configured via environment variables (PORT, MODE, LOG_LEVEL, ALLOWED_ORIGINS). Fixtures are copied into the image, but you can also mount them as a volume if you want to update test data without rebuilding.

