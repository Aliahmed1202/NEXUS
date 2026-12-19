# NEXUS — Deployment Matrix

> **Rule:** Never fabricate deployment URLs or include secret values. Mark undeployed services as `PENDING`.

| # | Service | Owner | Target Platform | Public Base URL | Health Endpoint | Swagger Endpoint | Status | Required Env Var Names |
|---:|---|---|---|---|---|---|---|---|
| 1 | `web` (Next.js) | Shared | Vercel | `https://nexus-web-mu-eight.vercel.app` | `N/A` | `N/A` | `DEPLOYED` | `NEXT_PUBLIC_API_BASE_URL`, `NEXT_PUBLIC_WS_URL` |
| 2 | `api-gateway` | Shared | Railway | `https://api-gateway-production-3453d243.up.railway.app` | `/health` | `/api/docs` | `DEPLOYED` | `NODE_ENV`, `PORT`, `SERVICE_NAME`, `SERVICE_VERSION`, `JWT_SECRET`, `JWT_ISSUER`, `JWT_AUDIENCE`, `CORS_ALLOWED_ORIGINS`, `GATEWAY_TIMEOUT_MS`, `AUTH_SERVICE_URL`, `*_SERVICE_URL` |
| 3 | `auth-service` | Shared | Railway | `https://auth-service-production-a59b7a0e.up.railway.app` | `/health` | `/api/docs` | `DEPLOYED` | `NODE_ENV`, `PORT`, `SERVICE_NAME`, `SERVICE_VERSION`, `MONGODB_URI`, `JWT_SECRET`, `JWT_ISSUER`, `JWT_AUDIENCE`, `JWT_ACCESS_EXPIRATION`, `JWT_REFRESH_EXPIRATION`, `CORS_ALLOWED_ORIGINS` |
| 4 | `incident-service` | Student 1 | Railway | `https://incident-service-production-70aea508.up.railway.app` | `/health` | `/api/docs` | `DEPLOYED` | `NODE_ENV`, `PORT`, `MONGODB_URI`, `JWT_SECRET`, `RABBITMQ_URL`, `RISK_SERVICE_URL` |
| 5 | `risk-service` | Student 1 | Railway | `https://risk-service-production-79890284.up.railway.app` | `/health` | `/api/docs` | `DEPLOYED` | `NODE_ENV`, `PORT`, `MONGODB_URI`, `JWT_SECRET`, `RABBITMQ_URL` |
| 6 | `device-service` | Student 2 | Railway | `https://device-service-production-298f5958.up.railway.app` | `/health` | `/api/docs` | `DEPLOYED` | `NODE_ENV`, `PORT`, `MONGODB_URI`, `JWT_SECRET`, `RABBITMQ_URL`, `LOCATION_SERVICE_URL` |
| 7 | `telemetry-service` | Student 2 | Railway | `https://telemetry-service-production-ea122de4.up.railway.app` | `/health` | `/api/docs` | `DEPLOYED` | `NODE_ENV`, `PORT`, `MONGODB_URI`, `JWT_SECRET`, `RABBITMQ_URL`, `MQTT_BROKER_URL`, `DEVICE_SERVICE_URL` |
| 8 | `dispatch-service` | Student 3 | Railway | `https://dispatch-service-production-059466f6.up.railway.app` | `/health` | `/api/docs` | `DEPLOYED` | `NODE_ENV`, `PORT`, `MONGODB_URI`, `JWT_SECRET`, `RABBITMQ_URL`, `TEAM_SERVICE_URL`, `ROUTE_SERVICE_URL`, `ALLOCATION_SERVICE_URL`, `WEBHOOK_SECRET` |
| 9 | `team-service` | Student 3 | Railway | `https://team-service-production.up.railway.app` | `/health` | `/api/docs` | `DEPLOYED` | `NODE_ENV`, `PORT`, `MONGODB_URI`, `JWT_SECRET`, `RABBITMQ_URL` |
| 10 | `location-service` | Student 4 | Railway | `https://location-service-production-c8ff5687.up.railway.app` | `/health` | `/api/docs` | `DEPLOYED` | `NODE_ENV`, `PORT`, `MONGODB_URI`, `JWT_SECRET`, `RABBITMQ_URL` |
| 11 | `route-service` | Student 4 | Railway | `https://route-service-production-706088d4.up.railway.app` | `/health` | `/api/docs` | `DEPLOYED` | `NODE_ENV`, `PORT`, `MONGODB_URI`, `JWT_SECRET`, `RABBITMQ_URL`, `LOCATION_SERVICE_URL` |
| 12 | `resource-service` | Student 5 | Railway | `https://resource-service-production-be383320.up.railway.app` | `/health` | `/api/docs` | `DEPLOYED` | `NODE_ENV`, `PORT`, `MONGODB_URI`, `JWT_SECRET`, `RABBITMQ_URL` |
| 13 | `allocation-service` | Student 5 | Railway | `https://allocation-service-production.up.railway.app` | `/health` | `/api/docs` | `DEPLOYED` | `NODE_ENV`, `PORT`, `MONGODB_URI`, `JWT_SECRET`, `RABBITMQ_URL`, `RESOURCE_SERVICE_URL`, `DISPATCH_SERVICE_URL`, `WEBHOOK_SECRET` |
| 14 | `notification-service` | Student 6 | Railway | `PENDING` | `/health` | `/api/docs` | `PENDING` | `NODE_ENV`, `PORT`, `MONGODB_URI`, `JWT_SECRET`, `RABBITMQ_URL` |
| 15 | `analytics-service` | Student 6 | Railway | `PENDING` | `/health` | `/api/docs` | `PENDING` | `NODE_ENV`, `PORT`, `MONGODB_URI`, `JWT_SECRET`, `RABBITMQ_URL` |

> **Railway Free Plan Note:** Project `NEXUS` currently runs 5 active services (`mongodb`, `rabbitmq`, `redis`, `auth-service`, `api-gateway`), which hits the Railway Free Plan 5-service resource provision limit (`Free plan resource provision limit exceeded`). The remaining 12 domain microservices remain `PENDING` until either the Railway plan is upgraded or each of the 6 students deploys their 2 assigned services on their own Railway account using `apps/<service>/railway.json`.
