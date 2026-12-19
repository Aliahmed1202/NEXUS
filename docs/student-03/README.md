# Student 3 — Emergency Response Domain

## 1. Microservices Overview
- **Dispatch Service (`apps/dispatch-service`, Port `4301`, DB `nexus_dispatch_db`):** Manages emergency dispatch requests, team assignments, response duration metrics, and HMAC-SHA256 allocation webhooks.
- **Response Team Service (`apps/team-service`, Port `4302`, DB `nexus_teams_db`):** Manages emergency teams, capabilities, availability statuses, and simulated GeoJSON locations.

## 2. Architecture Diagram
```mermaid
flowchart LR
    Web["Next.js Frontend (3000)"] -->|4s Short Poll| GW["API Gateway (4000)"]
    GW --> Dsp["Dispatch Service (4301)\nnexus_dispatch_db"]
    GW --> Team["Team Service (4302)\nnexus_teams_db"]
    Dsp -->|REST /routes/calculate| Route["Route Service (4402)"]
    Alloc["Allocation Service (4502)"] -->|HMAC Webhook| Dsp
```

## 3. API Endpoints
| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| `POST` | `/dispatch` | Create dispatch request | JWT + Role |
| `GET` | `/dispatch` | List dispatches (short-poll target) | JWT |
| `POST` | `/dispatch/:id/assign` | Assign response team | JWT + Role |
| `PATCH` | `/dispatch/:id/status` | Update status & response duration | JWT + Role |
| `POST` | `/dispatch/webhooks/allocation` | Receive signed allocation webhook | HMAC-SHA256 |
| `POST` | `/teams` | Register response team | JWT + Role |
| `GET` | `/teams/available` | List available teams | JWT |
| `PATCH` | `/teams/:id/location` | Update GeoJSON team coordinates | JWT + Role |

## 4. Database Schemas
- **`nexus_dispatch_db`:** `dispatch_requests`, `dispatch_assignments`, `dispatch_history`.
- **`nexus_teams_db`:** `response_teams`, `team_members`, `team_shifts`, `team_status_history`.

## 5. Real-Time Feature
- **Method:** HTTP Short Polling (4-second interval via TanStack Query `refetchInterval: 4000` when `/response/live-board` is active).
- **Files:** `apps/web/src/pages/response/live-board.tsx`, `apps/dispatch-service/src/domain/controllers/dispatch.controller.ts`.

## 6. Next.js Rendering
- **CSR:** `apps/web/src/pages/response/live-board.tsx`
- **SSR:** `apps/web/src/pages/response/dispatch/[id].tsx`
- **SSG:** `apps/web/src/pages/guides/response-procedures.tsx`
- **ISR:** `apps/web/src/pages/public/response-capabilities.tsx` (`revalidate: 60`)

## 7. NestJS Building Blocks
All 7 blocks implemented in `apps/dispatch-service/src/` and `apps/team-service/src/`.

## 8. Integration
```mermaid
sequenceDiagram
    Allocation->>Dispatch: POST /dispatch/webhooks/allocation (HMAC + timestamp)
    Dispatch->>Dispatch: Verify HMAC & 5-min replay window
    Dispatch-->>Allocation: 201 { accepted: true }
```

## 9. Deployment
- **Status:** `PENDING`.
- **Required Env Vars:** `PORT`, `MONGODB_URI`, `JWT_SECRET`, `RABBITMQ_URL`, `WEBHOOK_SECRET`, `ROUTE_SERVICE_URL`.

## 10. Local Setup and Testing
```powershell
pnpm --filter @nexus/dispatch-service test
pnpm --filter @nexus/team-service test
pnpm test:integration
```
