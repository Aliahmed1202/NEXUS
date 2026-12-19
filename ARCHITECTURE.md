# NEXUS — System Architecture

**Version:** 1.0  
**Course:** CS425 — Service-Oriented Computing

---

## 1. High-Level Architecture

```mermaid
flowchart TB
    Users["Operators / Analysts / Teams"] --> Web["Next.js Frontend (Port 3000)"]
    Web -->|REST / SSE / Long & Short Poll| GW["API Gateway (Port 4000)"]
    Web -->|WebSocket Telemetry| Telemetry

    GW --> Auth["Auth Service (Port 4001)\nnexus_auth_db"]
    GW --> Incident["Incident Service (4101)\nnexus_incidents_db"]
    GW --> Risk["Risk Service (4102)\nnexus_risk_db"]
    GW --> Device["Device Service (4201)\nnexus_devices_db"]
    GW --> Telemetry["Telemetry Service (4202)\nnexus_telemetry_db"]
    GW --> Dispatch["Dispatch Service (4301)\nnexus_dispatch_db"]
    GW --> Team["Response Team Service (4302)\nnexus_teams_db"]
    GW --> Location["Location Service (4401)\nnexus_locations_db"]
    GW --> Route["Route Planning Service (4402)\nnexus_routes_db"]
    GW --> Resource["Resource Service (4501)\nnexus_resources_db"]
    GW --> Allocation["Allocation Service (4502)\nnexus_allocations_db"]
    GW --> Notification["Notification Service (4601)\nnexus_notifications_db"]
    GW --> Analytics["Analytics Service (4602)\nnexus_analytics_db"]

    Incident <--> RMQ["RabbitMQ Event Bus (5672)"]
    Risk <--> RMQ
    Telemetry <--> RMQ
    Dispatch <--> RMQ
    Team <--> RMQ
    Location <--> RMQ
    Resource <--> RMQ
    Allocation <--> RMQ
    Notification <--> RMQ
    Analytics <--> RMQ

    Telemetry <--> MQTT["MQTT Broker (1883)"]
    GW <--> Redis["Redis (6379)"]
    Prometheus["Prometheus (9090)"] --> GW
    Grafana["Grafana (3001)"] --> Prometheus
```

### Core Architectural Principles
- **Database per Service:** 13 isolated MongoDB databases (no cross-service DB queries).
- **API-First & Event-Driven:** Synchronous REST via API Gateway + asynchronous RabbitMQ domain events.
- **Correlation IDs:** Every request receives an `x-correlation-id` UUID at the API Gateway (or service entry) propagated across REST calls and RabbitMQ event envelopes.
- **Shared vs. Individual Ownership:** `apps/web`, `apps/api-gateway`, and `apps/auth-service` are shared infrastructure and do not count toward the 12 individually owned microservices.

---

## 2. Service Ownership Matrix

| Student | Domain | Microservice 1 (Port / DB) | Microservice 2 (Port / DB) | Real-Time Feature | Next.js Pages (CSR / SSR / SSG / ISR) |
|---|---|---|---|---|---|
| **Student 1** | Incident Intelligence | `incident-service` (`4101` / `nexus_incidents_db`) | `risk-service` (`4102` / `nexus_risk_db`) | HTTP Long Polling | `/incidents/live`, `/incidents/[id]`, `/guides/incident-response`, `/public/incident-statistics` |
| **Student 2** | Smart IoT | `device-service` (`4201` / `nexus_devices_db`) | `telemetry-service` (`4202` / `nexus_telemetry_db`) | WebSockets (+ MQTT) | `/iot/live-monitor`, `/iot/devices/[id]`, `/guides/iot-devices`, `/public/device-coverage` |
| **Student 3** | Emergency Response | `dispatch-service` (`4301` / `nexus_dispatch_db`) | `team-service` (`4302` / `nexus_teams_db`) | HTTP Short Polling | `/response/live-board`, `/response/dispatch/[id]`, `/guides/response-procedures`, `/public/response-capabilities` |
| **Student 4** | Geographic Intelligence | `location-service` (`4401` / `nexus_locations_db`) | `route-service` (`4402` / `nexus_routes_db`) | Server-Sent Events (Geo) | `/geo/live-map`, `/geo/locations/[id]`, `/guides/city-geography`, `/public/city-zones` |
| **Student 5** | Resource Management | `resource-service` (`4501` / `nexus_resources_db`) | `allocation-service` (`4502` / `nexus_allocations_db`) | HTTP Webhooks (HMAC) | `/resources/allocation-board`, `/resources/[id]`, `/guides/resource-management`, `/public/resource-catalog` |
| **Student 6** | Operational Intelligence | `notification-service` (`4601` / `nexus_notifications_db`) | `analytics-service` (`4602` / `nexus_analytics_db`) | Personalized Notification SSE *(pending instructor confirmation)* | `/intelligence/live-notifications`, `/intelligence/reports/[id]`, `/guides/operational-intelligence`, `/public/operational-trends` |

---

## 3. API Standards

### Success Envelope
```json
{
  "success": true,
  "data": {},
  "meta": {
    "correlationId": "uuid"
  }
}
```

### Error Envelope
```json
{
  "success": false,
  "error": {
    "code": "RESOURCE_NOT_AVAILABLE",
    "message": "Requested resource is unavailable."
  },
  "correlationId": "uuid"
}
```

---

## 4. Event-Driven Architecture (`packages/event-contracts`)

All asynchronous domain events use the RabbitMQ topic exchange `nexus.events` (with dead-letter exchange `nexus.dlx`) and follow this envelope:

```json
{
  "eventId": "uuid",
  "eventType": "incident.created",
  "eventVersion": 1,
  "source": "incident-service",
  "timestamp": "2026-01-01T00:00:00.000Z",
  "correlationId": "uuid",
  "payload": {}
}
```

Defined domain events:
- **IoT:** `device.registered`, `device.status.changed`, `telemetry.received`, `telemetry.anomaly.detected`
- **Incidents & Risk:** `incident.created`, `incident.verified`, `incident.severity.changed`, `incident.status.changed`, `incident.resolved`, `risk.assessment.completed`
- **Response:** `dispatch.requested`, `dispatch.assigned`, `dispatch.status.changed`, `team.location.updated`, `team.availability.changed`
- **Geographic:** `location.zone.updated`, `route.calculated`
- **Resources:** `resource.stock.changed`, `resource.low_stock`, `allocation.requested`, `allocation.approved`, `allocation.deployed`, `allocation.returned`
- **Intelligence:** `notification.created`, `notification.acknowledged`, `analytics.metrics.updated`

---

## 5. Security & RBAC

Roles enforced by `auth-service`, `api-gateway`, and downstream services:
1. `SUPER_ADMIN` — Full administration, user/role management, audit & system health access.
2. `COMMAND_CENTER_OPERATOR` — Create/manage incidents, request response, coordinate operations.
3. `INCIDENT_ANALYST` — Analyze incidents, review risk assessments, access historical data.
4. `RESPONSE_TEAM_LEADER` — Manage assigned teams, update dispatch/team status.
5. `RESOURCE_MANAGER` — Manage inventory, approve/deploy resource allocations.
6. `OBSERVER` — Read-only access to authorized dashboards and public/operational reports.

---

## 6. Mandatory NestJS Building Blocks

Every NestJS service implements all 7 required building blocks with real domain logic:
1. **Module** — Dependency injection & domain organization
2. **Controller** — REST endpoints with Swagger/OpenAPI annotations
3. **Service** — Business logic, Mongoose persistence, and event integration
4. **DTO** — Validated request/response structures (`class-validator` + `class-transformer`)
5. **Pipe** — Validation and transformation (`ValidationPipe`)
6. **Guard** — JWT authentication (`JwtAuthGuard`) & RBAC (`RolesGuard`)
7. **Interceptor** — Correlation ID propagation, response envelope normalization, and request timing
