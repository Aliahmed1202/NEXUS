# NEXUS Online Deployment Guide (Railway + Vercel + MongoDB Atlas)

Repository: `https://github.com/Aliahmed1202/NEXUS`

---

## 1. Prerequisites
1. **MongoDB Atlas:** Rotate any development password and create 13 isolated databases (`nexus_auth_db`, `nexus_incidents_db`, `nexus_risk_db`, `nexus_devices_db`, `nexus_telemetry_db`, `nexus_dispatch_db`, `nexus_teams_db`, `nexus_locations_db`, `nexus_routes_db`, `nexus_resources_db`, `nexus_allocations_db`, `nexus_notifications_db`, `nexus_analytics_db`) with dedicated per-service database users where supported.
2. **Railway Account:** Create one Railway project named `nexus-production`.
3. **Vercel Account:** Connect GitHub repository `Aliahmed1202/NEXUS`.

---

## 2. Provision Shared Brokers in Railway
Inside the `nexus-production` Railway project:
1. Add **RabbitMQ** (Docker image `rabbitmq:3.13-management-alpine` or CloudAMQP) → copy its connection string as `RABBITMQ_URL`.
2. Add **Redis** (Railway Redis template) → copy `REDIS_URL`.
3. *(Optional for MQTT)* Provision a managed MQTT broker (e.g., HiveMQ Cloud) → copy `MQTT_BROKER_URL`.

---

## 3. Configure Railway Shared Variables
In Railway **Project Settings → Shared Variables**, set:
- `NODE_ENV` = `production`
- `SERVICE_VERSION` = `1.0.0`
- `JWT_SECRET` = `<strong-32+-char-secret>`
- `JWT_ISSUER` = `nexus-auth-service`
- `JWT_AUDIENCE` = `nexus-platform`
- `WEBHOOK_SECRET` = `<strong-hmac-secret>`
- `RABBITMQ_URL` = `<your-rabbitmq-url>`
- `CORS_ALLOWED_ORIGINS` = `https://<your-vercel-domain>.vercel.app`

---

## 4. Deploy All 14 NestJS Services on Railway
For each service below, create a Railway Service from GitHub repo `Aliahmed1202/NEXUS`, set **Config-as-Code Path** to `apps/<service>/railway.json` (which points to `apps/<service>/Dockerfile` and `/health`), generate a **Public Domain**, and set its service-specific variables:

| Service | Config Path | `SERVICE_NAME` | `MONGODB_URI` Database |
|---|---|---|---|
| `auth-service` | `apps/auth-service/railway.json` | `auth-service` | `nexus_auth_db` |
| `incident-service` | `apps/incident-service/railway.json` | `incident-service` | `nexus_incidents_db` |
| `risk-service` | `apps/risk-service/railway.json` | `risk-service` | `nexus_risk_db` |
| `device-service` | `apps/device-service/railway.json` | `device-service` | `nexus_devices_db` |
| `telemetry-service` | `apps/telemetry-service/railway.json` | `telemetry-service` | `nexus_telemetry_db` |
| `dispatch-service` | `apps/dispatch-service/railway.json` | `dispatch-service` | `nexus_dispatch_db` |
| `team-service` | `apps/team-service/railway.json` | `team-service` | `nexus_teams_db` |
| `location-service` | `apps/location-service/railway.json` | `location-service` | `nexus_locations_db` |
| `route-service` | `apps/route-service/railway.json` | `route-service` | `nexus_routes_db` |
| `resource-service` | `apps/resource-service/railway.json` | `resource-service` | `nexus_resources_db` |
| `allocation-service` | `apps/allocation-service/railway.json` | `allocation-service` | `nexus_allocations_db` |
| `notification-service` | `apps/notification-service/railway.json` | `notification-service` | `nexus_notifications_db` |
| `analytics-service` | `apps/analytics-service/railway.json` | `analytics-service` | `nexus_analytics_db` |
| `api-gateway` | `apps/api-gateway/railway.json` | `api-gateway` | *(none)* |

> **Important for `api-gateway`:** Set all 13 `*_SERVICE_URL` variables (`AUTH_SERVICE_URL`, `INCIDENT_SERVICE_URL`, `RISK_SERVICE_URL`, `DEVICE_SERVICE_URL`, `TELEMETRY_SERVICE_URL`, `DISPATCH_SERVICE_URL`, `TEAM_SERVICE_URL`, `LOCATION_SERVICE_URL`, `ROUTE_SERVICE_URL`, `RESOURCE_SERVICE_URL`, `ALLOCATION_SERVICE_URL`, `NOTIFICATION_SERVICE_URL`, `ANALYTICS_SERVICE_URL`) to each service's Railway internal URL (`http://<service>.railway.internal:<PORT>`) or public `https://` URL.

> **Cross-Service URLs:**
> - On `incident-service`: set `RISK_SERVICE_URL`
> - On `telemetry-service`: set `DEVICE_SERVICE_URL` and `MQTT_BROKER_URL`
> - On `dispatch-service`: set `ROUTE_SERVICE_URL`
> - On `allocation-service`: set `DISPATCH_SERVICE_URL`

---

## 5. Deploy Frontend (`apps/web`) on Vercel
1. In Vercel, import `Aliahmed1202/NEXUS`.
2. Set **Root Directory** to `apps/web` (Vercel automatically reads `apps/web/vercel.json`).
3. Set Environment Variables:
   - `NEXT_PUBLIC_API_BASE_URL` = `https://<your-api-gateway-domain>/api/v1`
   - `NEXT_PUBLIC_WS_URL` = `https://<your-telemetry-service-domain>`
4. Deploy, then copy the live Vercel URL back into Railway's `CORS_ALLOWED_ORIGINS`.

---

## 6. Post-Deployment Verification
1. Open `https://<api-gateway>/api/v1/system/health` — verify all 14 backend services report `UP`.
2. Open `https://<vercel-app>/system/health` and `https://<vercel-app>/system/rendering-lab`.
3. Update `docs/deployment/DEPLOYMENT_MATRIX.md` with the verified public URLs.
