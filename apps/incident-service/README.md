# NEXUS Incident Service (`incident-service`)

- **Owner:** Student 1 — Incident Intelligence Domain
- **Port:** `4101`
- **Database:** `nexus_incidents_db`
- **Real-Time Feature:** HTTP Long Polling (`GET /incidents/:id/updates?sinceVersion=&timeoutMs=`)
- **Swagger:** `/api/docs`
- **Health:** `/health`, `/health/live`, `/health/ready`, `/metrics`
