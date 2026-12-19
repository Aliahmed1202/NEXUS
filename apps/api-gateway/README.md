# NEXUS API Gateway (`api-gateway`)

- **Port:** `4000`
- **API Prefix:** `/api/v1/*`
- **Swagger UI:** `/api/docs`
- **Health Endpoints:** `/health`, `/health/live`, `/health/ready`, `/metrics`, `/api/v1/system/health`

## Responsibilities
- Central API entry point & domain routing (`/api/v1/auth/*`, `/api/v1/incidents/*`, etc.)
- JWT verification & RBAC guard enforcement
- Rate limiting (`@nestjs/throttler`)
- Correlation ID generation & propagation (`x-correlation-id`)
- Aggregated health probing across all 15 NEXUS platform components
