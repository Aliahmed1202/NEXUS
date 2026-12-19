# NEXUS — Academic Grading Matrix (CS425)

**Status Legend:** `NOT_STARTED` | `IN_PROGRESS` | `IMPLEMENTED` | `TESTED` | `DEPLOYED` | `VERIFIED`

---

## 1. Grading Rubric

| Criterion | Maximum Marks |
|---|---:|
| Independent Microservices (12 total, 2 per student + isolated DBs) | 25 |
| Real-time Feature (1 distinct method per student) | 20 |
| Next.js Rendering Methods (CSR, SSR, SSG, ISR — 4 per student) | 15 |
| NestJS Building Blocks (all 7 per service) | 15 |
| Online Deployment (all 15 mandatory apps) | 15 |
| Integration and Documentation (cross-service + 10-section docs) | 10 |
| **Total** | **100** |

---

## 2. Shared Infrastructure Status

| Component | Port | Database | Status | Notes |
|---|---|---|---|---|
| `apps/auth-service` | 4001 | `nexus_auth_db` | `TESTED` | Phase 1 implemented; 10/10 unit tests passing |
| `apps/api-gateway` | 4000 | N/A | `TESTED` | Phase 1 implemented; 5/5 unit tests passing |
| `apps/web` (Next.js) | 3000 | N/A | `TESTED` | Phase 4 complete: `next build`, `typecheck`, `lint` passed (24 rendering pages) |

---

## 3. Individual Student Deliverables

| Student | Domain | Microservices & DBs | Real-Time Method | Rendering Pages | NestJS Blocks | Integrations | Docs (`docs/student-0X`) | Deployment |
|---|---|---|---|---|---|---|---|---|
| **Student 1** *(TBD)* | Incident Intelligence | `incident-service` (`nexus_incidents_db`), `risk-service` (`nexus_risk_db`) — `TESTED` | HTTP Long Polling — `IMPLEMENTED` | `/incidents/live`, `/incidents/[id]`, `/guides/incident-response`, `/public/incident-statistics` — `TESTED` | `IMPLEMENTED` | Telemetry → Incident → Risk → Dispatch/Notification — `TESTED` | `NOT_STARTED` | `PENDING` |
| **Student 2** *(TBD)* | Smart IoT | `device-service` (`nexus_devices_db`), `telemetry-service` (`nexus_telemetry_db`) — `TESTED` | WebSockets (+ MQTT) — `NOT_STARTED` | `/iot/live-monitor`, `/iot/devices/[id]`, `/guides/iot-devices`, `/public/device-coverage` — `TESTED` | `IMPLEMENTED` | Device ↔ Telemetry → Incident/Analytics/Location — `TESTED` | `NOT_STARTED` | `PENDING` |
| **Student 3** *(TBD)* | Emergency Response | `dispatch-service` (`nexus_dispatch_db`), `team-service` (`nexus_teams_db`) — `TESTED` | HTTP Short Polling — `IMPLEMENTED` | `/response/live-board`, `/response/dispatch/[id]`, `/guides/response-procedures`, `/public/response-capabilities` — `TESTED` | `IMPLEMENTED` | Incident → Dispatch → Route/Allocation — `TESTED` | `NOT_STARTED` | `PENDING` |
| **Student 4** *(TBD)* | Geographic Intelligence | `location-service` (`nexus_locations_db`), `route-service` (`nexus_routes_db`) — `TESTED` | Server-Sent Events (Geo) — `NOT_STARTED` | `/geo/live-map`, `/geo/locations/[id]`, `/guides/city-geography`, `/public/city-zones` — `TESTED` | `IMPLEMENTED` | Incident/Device/Dispatch ↔ Location/Route → Analytics — `TESTED` | `NOT_STARTED` | `PENDING` |
| **Student 5** *(TBD)* | Resource Management | `resource-service` (`nexus_resources_db`), `allocation-service` (`nexus_allocations_db`) — `TESTED` | HTTP Webhooks (HMAC) — `TESTED` | `/resources/allocation-board`, `/resources/[id]`, `/guides/resource-management`, `/public/resource-catalog` — `TESTED` | `IMPLEMENTED` | Dispatch ↔ Allocation ↔ Resource → Analytics — `TESTED` | `NOT_STARTED` | `PENDING` |
| **Student 6** *(TBD)* | Operational Intelligence | `notification-service` (`nexus_notifications_db`), `analytics-service` (`nexus_analytics_db`) — `TESTED` | Personalized Notification SSE *(requires instructor confirmation)* — `NOT_STARTED` | `/intelligence/live-notifications`, `/intelligence/reports/[id]`, `/guides/operational-intelligence`, `/public/operational-trends` — `TESTED` | `IMPLEMENTED` | Consumes Incident, Dispatch, Telemetry, Allocation events — `TESTED` | `NOT_STARTED` | `PENDING` |
