# NEXUS — Implementation Plan

**Course:** CS425 — Service-Oriented Computing  
**Status:** Phases 1–6 & Phase 8 Docs Complete (Phase 7 Online Deployment Pending)

---

## 1. Implementation Phases

### Phase 1 — Architecture and Foundation (`TESTED`)
- [x] Initialize pnpm workspace monorepo and git repository
- [x] Define `CODEOWNERS` and service ownership matrix
- [x] Create `IMPLEMENTATION_PLAN.md`, `ARCHITECTURE.md`, `GRADING_MATRIX.md`, and `docs/deployment/DEPLOYMENT_MATRIX.md`
- [x] Implement shared packages (`@nexus/shared-types`, `@nexus/api-contracts`, `@nexus/event-contracts`, `@nexus/configuration`, `@nexus/ui`)
- [x] Configure Docker Compose and infrastructure services (RabbitMQ, Redis, MQTT, Prometheus, Grafana)
- [x] Implement Shared Authentication Service (`apps/auth-service`, DB: `nexus_auth_db`, Port: `4001`)
- [x] Implement Shared API Gateway (`apps/api-gateway`, Port: `4000`)
- [x] Verify Phase 1 build, typecheck, lint, and unit tests

### Phase 2 — Mandatory Microservices (`TESTED`)
Implement all 12 individually owned NestJS microservices (2 per student), each with its own MongoDB database, all 7 NestJS building blocks, Swagger, health endpoints, and unit tests:
- [x] Student 1: `incident-service` (`4101`, `nexus_incidents_db`) & `risk-service` (`4102`, `nexus_risk_db`)
- [x] Student 2: `device-service` (`4201`, `nexus_devices_db`) & `telemetry-service` (`4202`, `nexus_telemetry_db`)
- [x] Student 3: `dispatch-service` (`4301`, `nexus_dispatch_db`) & `team-service` (`4302`, `nexus_teams_db`)
- [x] Student 4: `location-service` (`4401`, `nexus_locations_db`) & `route-service` (`4402`, `nexus_routes_db`)
- [x] Student 5: `resource-service` (`4501`, `nexus_resources_db`) & `allocation-service` (`4502`, `nexus_allocations_db`)
- [x] Student 6: `notification-service` (`4601`, `nexus_notifications_db`) & `analytics-service` (`4602`, `nexus_analytics_db`)

### Phase 3 — Service Integration (`TESTED`)
- [x] Configure RabbitMQ topic exchange (`nexus.events`), dead-letter exchange (`nexus.dlx`), and idempotent consumers
- [x] Implement cross-service REST integrations and correlation ID propagation
- [x] Add integration tests across domain pairs (`tests/integration/`)

### Phase 4 — Frontend (`TESTED`)
- [x] Initialize Next.js Pages Router app (`apps/web`, Port: `3000`) with dark-navy command-center theme
- [x] Implement JWT authentication flow, RBAC navigation, and Command Center dashboard
- [x] Implement all 24 rendering demonstration pages (CSR, SSR, SSG, ISR — 4 per student)
- [x] Implement `/system/rendering-lab`, `/system/health`, and `/system/academic-review`

### Phase 5 — Real-Time Features (`TESTED`)
- [x] Student 1: HTTP Long Polling (`/incidents/:id/updates`)
- [x] Student 2: WebSockets via Socket.IO (`/telemetry`) + MQTT telemetry subscriber
- [x] Student 3: HTTP Short Polling (4s conditional polling on `/response/live-board`)
- [x] Student 4: Server-Sent Events (`/locations/events/stream`)
- [x] Student 5: Signed HTTP Webhooks (HMAC-SHA256, replay protection, Webhook Inspector)
- [x] Student 6: Personalized Notification SSE (`/notifications/stream`) — *awaiting instructor confirmation per Section 14.3*

### Phase 6 — Advanced Technologies (`TESTED`)
- [x] Interactive MapLibre GL JS map (`apps/web/src/components/geo/CityMap.tsx`)
- [x] Three.js 3D Digital Twin with 2D fallback (`apps/web/src/components/digital-twin/CityTwin3D.tsx`)
- [x] Scenario Simulator (Scenarios A, B, C) & deterministic API seed script (`tools/seed/seed-city.mjs`)
- [x] Explainable Risk Intelligence (`risk-baseline-v1`)
- [x] GitHub Actions CI pipeline (`.github/workflows/ci.yml`)

### Phase 7 — Deployment (`NOT_STARTED`)
- [ ] Deploy Next.js frontend to Vercel
- [ ] Deploy 14 NestJS backend services to Railway/Render
- [ ] Provision production MongoDB Atlas database users, RabbitMQ, Redis, and MQTT brokers
- [ ] Validate HTTPS, WebSockets, SSE, Long Polling, and Webhooks online

### Phase 8 — Documentation and Evaluation (`IMPLEMENTED`)
- [x] Complete 10-section individual documentation in `docs/student-01/` through `docs/student-06/`
- [ ] Capture verified screenshots after online deployment and update `DEPLOYMENT_MATRIX.md`

---

## 2. Unresolved Dependencies & Blockers

1. **Student 6 Real-Time Method Approval (CRITICAL ACADEMIC REQUIREMENT):**
   - The course specification lists 5 distinct real-time methods for 6 students.
   - **Action Required:** Obtain instructor confirmation before finalizing Student 6's method:
     - *Primary Proposal:* Personalized Notification SSE (functionally distinct from Student 4's geographic SSE).
     - *Alternative:* MQTT subscriber if explicitly approved by the instructor.
2. **Production Hosting & Managed Infrastructure:**
   - Target hosting accounts/tokens are not yet provisioned for Vercel (frontend), Railway/Render (14 backend containers), managed RabbitMQ, managed Redis, and managed MQTT.
3. **MongoDB Atlas Credentials & Database Isolation:**
   - `master_prompot.md` contains a development cluster URI. Before any public or shared deployment, rotate those credentials and create isolated per-service MongoDB Atlas users for each of the 13 databases (`nexus_auth_db` through `nexus_analytics_db`).
4. **Local Docker Desktop Daemon:**
   - Docker CLI is installed (`29.8.2`), but the Docker Desktop Linux engine pipe is currently stopped. Start Docker Desktop before running `docker compose up`.
5. **Student Identity Mapping:**
   - Replace `Student 1`–`Student 6` placeholders in `.github/CODEOWNERS`, `GRADING_MATRIX.md`, and `/system/academic-review` with actual student names, university IDs, and GitHub handles.
