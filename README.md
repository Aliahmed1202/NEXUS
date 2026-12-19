# NEXUS — AI-Powered Real-Time Crisis Management & Digital Twin Platform

**Course:** CS425 — Service-Oriented Computing  
**Architecture:** Distributed Microservices (NestJS + MongoDB + RabbitMQ + Redis + MQTT + Next.js)

> NEXUS is an educational simulation and decision-support platform for monitoring a simulated smart city, detecting anomalies, coordinating emergency response, and visualizing operational intelligence.

## Documentation

- [ARCHITECTURE.md](ARCHITECTURE.md) — System architecture, service ownership matrix, API/event contracts, and security design.
- [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) — Phased implementation roadmap, current progress, and unresolved dependencies.
- [GRADING_MATRIX.md](GRADING_MATRIX.md) — CS425 academic grading rubric, per-student deliverables, and verification status.
- [docs/deployment/DEPLOYMENT_MATRIX.md](docs/deployment/DEPLOYMENT_MATRIX.md) — Online deployment tracking matrix.

## Quick Start (Phase 1 Foundation)

```powershell
# 1. Install workspace dependencies
pnpm install

# 2. Build shared packages and services
pnpm --filter "./packages/*" build
pnpm --filter "./apps/*" build

# 3. Run typecheck, lint, and unit tests
pnpm -r typecheck
pnpm -r lint
pnpm -r test
```

## Local Port Allocation

| Application | Port | Owner |
|---|---:|---|
| Next.js Frontend (`apps/web`) | 3000 | Shared |
| API Gateway (`apps/api-gateway`) | 4000 | Shared |
| Authentication Service (`apps/auth-service`) | 4001 | Shared |
| Incident Service | 4101 | Student 1 |
| Risk Assessment Service | 4102 | Student 1 |
| Device Service | 4201 | Student 2 |
| Telemetry Service | 4202 | Student 2 |
| Dispatch Service | 4301 | Student 3 |
| Response Team Service | 4302 | Student 3 |
| Location Service | 4401 | Student 4 |
| Route Planning Service | 4402 | Student 4 |
| Resource Service | 4501 | Student 5 |
| Allocation Service | 4502 | Student 5 |
| Notification Service | 4601 | Student 6 |
| Analytics Service | 4602 | Student 6 |
| RabbitMQ (AMQP / Management) | 5672 / 15672 | Infrastructure |
| Redis | 6379 | Infrastructure |
| MQTT (Mosquitto) | 1883 | Infrastructure |
| Prometheus | 9090 | Infrastructure |
| Grafana | 3001 | Infrastructure |
