# Student 5 — Resource Management Domain

## 1. Microservices Overview
- **Resource Service (`apps/resource-service`, Port `4501`, DB `nexus_resources_db`):** Manages emergency inventory, low-stock warnings, and atomic `$inc` stock adjustments with non-negative guards.
- **Allocation Service (`apps/allocation-service`, Port `4502`, DB `nexus_allocations_db`):** Manages idempotent resource reservations, approval/deployment/return workflows, and HMAC-SHA256 signed webhook delivery.

## 2. Architecture Diagram
```mermaid
flowchart LR
    GW["API Gateway (4000)"] --> Res["Resource Service (4501)\nnexus_resources_db"]
    GW --> Alloc["Allocation Service (4502)\nnexus_allocations_db"]
    Alloc -->|HMAC-SHA256 Webhook| Dsp["Dispatch Service (4301)"]
    Alloc -->|RabbitMQ: allocation.*| RMQ["RabbitMQ (nexus.events)"]
```

## 3. API Endpoints
| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| `POST` | `/resources` | Register resource | JWT + Role |
| `GET` | `/resources/low-stock` | List low-stock items | JWT |
| `POST` | `/resources/:id/adjustments` | Atomic stock adjustment | JWT + Role |
| `POST` | `/allocations` | Idempotent reservation | JWT + Role |
| `POST` | `/allocations/:id/approve` | Approve & trigger webhook | JWT + Role |
| `GET` | `/allocations/webhooks/deliveries` | Webhook Inspector log | JWT |

## 4. Database Schemas
- **`nexus_resources_db`:** `resources`, `resource_categories`, `inventory_transactions`, `resource_maintenance`.
- **`nexus_allocations_db`:** `allocation_requests`, `allocations` (unique `idempotencyKey`), `allocation_history`, `webhook_deliveries`.

## 5. Real-Time Feature
- **Method:** Signed HTTP Webhooks (HMAC-SHA256 `x-nexus-signature` + `x-nexus-timestamp` + 5-minute replay protection + redacted Webhook Inspector).
- **Files:** `apps/allocation-service/src/domain/services/allocation.service.ts`, `apps/web/src/pages/resources/allocation-board.tsx`.

## 6. Next.js Rendering
- **CSR:** `apps/web/src/pages/resources/allocation-board.tsx`
- **SSR:** `apps/web/src/pages/resources/[id].tsx`
- **SSG:** `apps/web/src/pages/guides/resource-management.tsx`
- **ISR:** `apps/web/src/pages/public/resource-catalog.tsx` (`revalidate: 60`)

## 7. NestJS Building Blocks
All 7 blocks implemented in `apps/resource-service/src/` and `apps/allocation-service/src/`.

## 8. Integration
```mermaid
sequenceDiagram
    Manager->>Allocation: POST /allocations/:id/approve
    Allocation->>Dispatch: POST /dispatch/webhooks/allocation (HMAC)
    Dispatch-->>Allocation: 201 { accepted: true }
    Allocation->>Allocation: Log delivery in webhook_deliveries
```

## 9. Deployment
- **Status:** `PENDING`.
- **Required Env Vars:** `PORT`, `MONGODB_URI`, `JWT_SECRET`, `RABBITMQ_URL`, `WEBHOOK_SECRET`, `DISPATCH_SERVICE_URL`.

## 10. Local Setup and Testing
```powershell
pnpm --filter @nexus/resource-service test
pnpm --filter @nexus/allocation-service test
pnpm test:integration
```
