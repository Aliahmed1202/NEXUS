# Student 1 — Incident Intelligence Domain

## 1. Microservices Overview
- **Incident Service (`apps/incident-service`, Port `4101`, DB `nexus_incidents_db`):** Manages the full incident lifecycle, versioned optimistic updates, audit timelines, operator notes, duplicate detection, and HTTP Long Polling.
- **Risk Assessment Service (`apps/risk-service`, Port `4102`, DB `nexus_risk_db`):** Calculates explainable weighted risk scores (`risk-baseline-v1`), stores assessment history, and manages configurable risk rules.

## 2. Architecture Diagram
```mermaid
flowchart LR
    Web["Next.js Frontend (3000)"] --> GW["API Gateway (4000)"]
    GW --> Auth["Auth Service (4001)\nnexus_auth_db"]
    GW --> Inc["Incident Service (4101)\nnexus_incidents_db"]
    GW --> Risk["Risk Service (4102)\nnexus_risk_db"]
    Inc -->|REST /risks/assess| Risk
    Tel["Telemetry Service (4202)"] -->|RabbitMQ: telemetry.anomaly.detected| Inc
    Inc -->|RabbitMQ: incident.created| RMQ["RabbitMQ (nexus.events)"]
```

## 3. API Endpoints
| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| `POST` | `/incidents` | Create incident + timeline | JWT + Role |
| `GET` | `/incidents` | List & filter incidents | JWT |
| `GET` | `/incidents/statistics` | Incident KPI counts | JWT |
| `GET` | `/incidents/:id` | Get incident detail | JWT |
| `PATCH` | `/incidents/:id/status` | Transition status + bump version | JWT + Role |
| `GET` | `/incidents/:id/updates` | HTTP Long Polling (`sinceVersion`, `timeoutMs`) | JWT |
| `POST` | `/risks/assess` | Compute explainable risk score | JWT + Role |
| `GET` | `/risks/incident/:incidentId` | Risk assessments for incident | JWT |

## 4. Database Schemas
- **`nexus_incidents_db`:** `incidents` (`incidentId` unique, `title`, `type`, `severity`, `status`, `version`, `scenarioId`), `incident_timeline`, `incident_notes`.
- **`nexus_risk_db`:** `risk_assessments` (`assessmentId` unique, `incidentId`, `riskScore`, `riskLevel`, `factors`, `requiresHumanReview`), `risk_rules`, `risk_thresholds`, `risk_history`.

## 5. Real-Time Feature
- **Method:** HTTP Long Polling (`GET /incidents/:id/updates?sinceVersion=&timeoutMs=`).
- **Files:** `apps/incident-service/src/domain/services/incident.service.ts` (`waitForUpdates`), `apps/web/src/pages/incidents/live.tsx`.
- **Behavior:** Holds the HTTP request until `incident.version > sinceVersion` via an internal `EventEmitter` or `timeoutMs` expires, returning `{ updated, timedOut, incident }`.

## 6. Next.js Rendering
- **CSR:** `apps/web/src/pages/incidents/live.tsx` (`/incidents/live`)
- **SSR:** `apps/web/src/pages/incidents/[id].tsx` (`/incidents/[id]`, `getServerSideProps` + `private, no-store`)
- **SSG:** `apps/web/src/pages/guides/incident-response.tsx` (`/guides/incident-response`, `getStaticProps`)
- **ISR:** `apps/web/src/pages/public/incident-statistics.tsx` (`/public/incident-statistics`, `revalidate: 60`)

## 7. NestJS Building Blocks
1. **Module:** `apps/incident-service/src/domain/domain.module.ts`, `apps/risk-service/src/domain/domain.module.ts`
2. **Controller:** `src/domain/controllers/incident.controller.ts`, `risk.controller.ts`
3. **Service:** `src/domain/services/incident.service.ts`, `risk.service.ts`
4. **DTO:** `src/domain/dto/incident.dto.ts`, `risk.dto.ts`
5. **Pipe:** `src/common/pipes/validation.pipe.ts`
6. **Guard:** `src/common/guards/jwt-auth.guard.ts`, `roles.guard.ts`
7. **Interceptor:** `src/common/interceptors/response.interceptor.ts`

## 8. Integration
```mermaid
sequenceDiagram
    Telemetry->>RabbitMQ: telemetry.anomaly.detected
    RabbitMQ->>Incident: handleTelemetryAnomaly()
    Incident->>Risk: POST /risks/assess
    Risk-->>Incident: { riskScore, riskLevel, factors }
```

## 9. Deployment
- **Status:** `PENDING` (see `docs/deployment/DEPLOYMENT_MATRIX.md`).
- **Required Env Vars:** `PORT`, `MONGODB_URI`, `JWT_SECRET`, `RABBITMQ_URL`, `RISK_SERVICE_URL`.

## 10. Local Setup and Testing
```powershell
pnpm install
pnpm --filter @nexus/incident-service test
pnpm --filter @nexus/risk-service test
pnpm test:integration
```
- **Screenshots:** Capture after local/online deployment verification.
