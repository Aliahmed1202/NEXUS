# Student 4 — Geographic Intelligence Domain

## 1. Microservices Overview
- **Location Service (`apps/location-service`, Port `4401`, DB `nexus_locations_db`):** Manages city zones, GeoJSON `[longitude, latitude]` locations with MongoDB `2dsphere` indexes, risk heatmaps, and Geographic SSE streaming.
- **Route Planning Service (`apps/route-service`, Port `4402`, DB `nexus_routes_db`):** Calculates deterministic Haversine routes, simulated urban travel ETAs, alternative routes, and simulated road restrictions.

## 2. Architecture Diagram
```mermaid
flowchart LR
    Web["Next.js MapLibre (3000)"] -->|SSE /locations/events/stream| Loc["Location Service (4401)\nnexus_locations_db"]
    GW["API Gateway (4000)"] --> Loc
    GW --> Route["Route Service (4402)\nnexus_routes_db"]
    RMQ["RabbitMQ (nexus.events)"] -->|incident.created, team.location.updated| Loc
```

## 3. API Endpoints
| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| `POST` | `/locations` | Create GeoJSON location | JWT + Role |
| `GET` | `/locations/nearby` | `2dsphere` radius search | JWT |
| `GET` | `/locations/geojson` | Export GeoJSON FeatureCollection | JWT |
| `GET` | `/locations/events/stream` | Geographic SSE stream | Public SSE |
| `POST` | `/routes/calculate` | Deterministic simulated route + ETA | JWT |
| `POST` | `/routes/alternatives` | Primary + alternative simulated routes | JWT |

## 4. Database Schemas
- **`nexus_locations_db`:** `locations` (`2dsphere` index on `coordinates`), `zones`, `facilities`, `geographic_layers`.
- **`nexus_routes_db`:** `routes`, `road_segments`, `road_restrictions`, `route_history`.

## 5. Real-Time Feature
- **Method:** Server-Sent Events (Geographic updates stream at `GET /locations/events/stream` with 15s heartbeat & unique event IDs).
- **Files:** `apps/location-service/src/domain/controllers/location.controller.ts`, `apps/web/src/pages/geo/live-map.tsx`.

## 6. Next.js Rendering
- **CSR:** `apps/web/src/pages/geo/live-map.tsx` (with MapLibre GL JS)
- **SSR:** `apps/web/src/pages/geo/locations/[id].tsx`
- **SSG:** `apps/web/src/pages/guides/city-geography.tsx`
- **ISR:** `apps/web/src/pages/public/city-zones.tsx` (`revalidate: 60`)

## 7. NestJS Building Blocks
All 7 blocks implemented in `apps/location-service/src/` and `apps/route-service/src/`.

## 8. Integration
Consumes `incident.created` and `team.location.updated` from RabbitMQ and serves route calculations to `dispatch-service`.

## 9. Deployment
- **Status:** `PENDING`.
- **Required Env Vars:** `PORT`, `MONGODB_URI`, `JWT_SECRET`, `RABBITMQ_URL`.

## 10. Local Setup and Testing
```powershell
pnpm --filter @nexus/location-service test
pnpm --filter @nexus/route-service test
pnpm test:integration
```
