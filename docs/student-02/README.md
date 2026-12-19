# Student 2 — Smart IoT Domain

## 1. Microservices Overview
- **Device Service (`apps/device-service`, Port `4201`, DB `nexus_devices_db`):** Manages simulated IoT sensor registration, configurations, battery/heartbeat monitoring, and maintenance logs.
- **Telemetry Service (`apps/telemetry-service`, Port `4202`, DB `nexus_telemetry_db`):** Ingests sensor readings, evaluates threshold anomalies, subscribes to MQTT topics, and streams live readings over Socket.IO WebSockets.

## 2. Architecture Diagram
```mermaid
flowchart LR
    Web["Next.js Frontend (3000)"] <-->|Socket.IO /telemetry| Tel["Telemetry Service (4202)\nnexus_telemetry_db"]
    MQTT["Mosquitto MQTT (1883)"] -->|nexus/devices/+/telemetry| Tel
    GW["API Gateway (4000)"] --> Dev["Device Service (4201)\nnexus_devices_db"]
    GW --> Tel
    Tel -->|RabbitMQ: telemetry.anomaly.detected| Inc["Incident Service (4101)"]
```

## 3. API Endpoints
| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| `POST` | `/devices` | Register simulated IoT device | JWT + Role |
| `GET` | `/devices` | List all devices | JWT |
| `POST` | `/devices/:id/heartbeat` | Record heartbeat & battery level | JWT |
| `GET` | `/devices/statistics` | Device fleet counts | JWT |
| `POST` | `/telemetry/readings` | Ingest reading & detect anomalies | JWT |
| `GET` | `/telemetry/anomalies` | List detected anomaly events | JWT |

## 4. Database Schemas
- **`nexus_devices_db`:** `devices` (`deviceId` unique, `type`, `status`, `batteryLevel`, `lastHeartbeatAt`), `device_configurations`, `device_health`, `maintenance_logs`.
- **`nexus_telemetry_db`:** `telemetry_readings`, `telemetry_aggregates`, `anomaly_events`.

## 5. Real-Time Feature
- **Method:** WebSockets via Socket.IO (`/telemetry` namespace) + MQTT internal ingestion (`nexus/devices/+/telemetry`).
- **Files:** `apps/telemetry-service/src/domain/gateways/telemetry.gateway.ts`, `apps/telemetry-service/src/integrations/mqtt.subscriber.ts`, `apps/web/src/pages/iot/live-monitor.tsx`.

## 6. Next.js Rendering
- **CSR:** `apps/web/src/pages/iot/live-monitor.tsx`
- **SSR:** `apps/web/src/pages/iot/devices/[id].tsx`
- **SSG:** `apps/web/src/pages/guides/iot-devices.tsx`
- **ISR:** `apps/web/src/pages/public/device-coverage.tsx` (`revalidate: 60`)

## 7. NestJS Building Blocks
All 7 blocks implemented in `apps/device-service/src/` and `apps/telemetry-service/src/` (`domain.module.ts`, `*.controller.ts`, `*.service.ts`, `*.dto.ts`, `common/pipes/validation.pipe.ts`, `common/guards/jwt-auth.guard.ts`, `common/interceptors/response.interceptor.ts`).

## 8. Integration
```mermaid
sequenceDiagram
    Device->>Telemetry: POST /telemetry/readings (smoke=580)
    Telemetry->>Telemetry: Broadcast WebSocket telemetry:anomaly
    Telemetry->>RabbitMQ: telemetry.anomaly.detected
    RabbitMQ->>Incident: Auto-create SENSOR incident
```

## 9. Deployment
- **Status:** `PENDING` (see `docs/deployment/DEPLOYMENT_MATRIX.md`).
- **Required Env Vars:** `PORT`, `MONGODB_URI`, `JWT_SECRET`, `RABBITMQ_URL`, `MQTT_BROKER_URL`, `DEVICE_SERVICE_URL`.

## 10. Local Setup and Testing
```powershell
pnpm --filter @nexus/device-service test
pnpm --filter @nexus/telemetry-service test
pnpm test:integration
```
