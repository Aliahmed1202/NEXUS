# NEXUS Authentication Service (`auth-service`)

- **Port:** `4001`
- **Database:** `nexus_auth_db` (Collections: `users`, `roles`, `refresh_tokens`, `login_attempts`, `audit_logs`)
- **Swagger UI:** `/api/docs`
- **Health Endpoints:** `/health`, `/health/live`, `/health/ready`, `/metrics`

## Endpoints
- `POST /auth/login`
- `POST /auth/register`
- `POST /auth/refresh`
- `POST /auth/logout`
- `GET /auth/me`
- `PATCH /auth/change-password`
- `GET /auth/users` (`SUPER_ADMIN`)
- `PATCH /auth/users/:id/status` (`SUPER_ADMIN`)
- `PATCH /auth/users/:id/role` (`SUPER_ADMIN`)
