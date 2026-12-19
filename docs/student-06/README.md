# Student 6 — Operational Intelligence Domain

## 1. Microservices Overview
- **Notification Service (`apps/notification-service`, Port `4601`, DB `nexus_notifications_db`):** Consumes critical domain events, deduplicates alerts, tracks read/acknowledged state, and streams personalized notifications via SSE.
- **Analytics Service (`apps/analytics-service`, Port `4602`, DB `nexus_analytics_db`):** Consumes all domain events (`#`) idempotently, aggregates daily KPIs, and generates persisted operational reports.

## 2. Architecture Diagram
```mermaid
flowchart LR
    RMQ["RabbitMQ (nexus.events)"] -->|incident, dispatch, telemetry, allocation| Notif["Notification Service (4601)\nnexus_notifications_db"]
    RMQ -->|# all events| Analyt["Analytics Service (4602)\nnexus_analytics_db"]
    Web["Next.js Frontend (3000)"] -->|SSE /notifications/stream| Notif
    GW["API Gateway (4000)"] --> Notif
    GW --> Analyt
```

## 3. API Endpoints
| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| `GET` | `/notifications` | List user notifications | JWT |
| `PATCH` | `/notifications/:id/acknowledge` | Acknowledge alert | JWT |
| `GET` | `/notifications/stream` | Personalized Notification SSE | Public SSE |
| `GET` | `/analytics/overview` | Operational KPI summary | JWT |
| `POST` | `/analytics/reports/generate` | Generate persisted report | JWT |
| `GET` | `/analytics/reports/:id` | Get report by ID | JWT |

## 4. Database Schemas
- **`nexus_notifications_db`:** `notifications` (`deduplicationKey`), `notification_preferences`, `notification_deliveries`, `notification_templates`.
- **`nexus_analytics_db`:** `analytics_events`, `daily_metrics`, `incident_metrics`, `response_metrics`, `resource_metrics`, `telemetry_metrics`, `generated_reports`.

## 5. Real-Time Feature
- **Method:** Personalized Notification SSE (`GET /notifications/stream?userId=...`) — functionally distinct from Student 4's geographic SSE.
- **Academic Note (Section 14.3):** The course lists 5 real-time methods for 6 students; instructor confirmation is required before finalizing Student 6's method.
- **Files:** `apps/notification-service/src/domain/controllers/notification.controller.ts`, `apps/web/src/pages/intelligence/live-notifications.tsx`.

## 6. Next.js Rendering
- **CSR:** `apps/web/src/pages/intelligence/live-notifications.tsx`
- **SSR:** `apps/web/src/pages/intelligence/reports/[id].tsx`
- **SSG:** `apps/web/src/pages/guides/operational-intelligence.tsx`
- **ISR:** `apps/web/src/pages/public/operational-trends.tsx` (`revalidate: 60`)

## 7. NestJS Building Blocks
All 7 blocks implemented in `apps/notification-service/src/` and `apps/analytics-service/src/`.

## 8. Integration
Consumes `incident.created`, `dispatch.assigned`, `allocation.approved`, and `telemetry.anomaly.detected` from teammates' services via RabbitMQ.

## 9. Deployment
- **Status:** `PENDING`.
- **Required Env Vars:** `PORT`, `MONGODB_URI`, `JWT_SECRET`, `RABBITMQ_URL`.

## 10. Local Setup and Testing
```powershell
pnpm --filter @nexus/notification-service test
pnpm --filter @nexus/analytics-service test
pnpm test:integration
```
