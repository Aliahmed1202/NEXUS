import { UserRole } from './enums';

export const CORRELATION_ID_HEADER = 'x-correlation-id';

export const SERVICE_PORTS = {
  WEB: 3000,
  API_GATEWAY: 4000,
  AUTH_SERVICE: 4001,
  INCIDENT_SERVICE: 4101,
  RISK_SERVICE: 4102,
  DEVICE_SERVICE: 4201,
  TELEMETRY_SERVICE: 4202,
  DISPATCH_SERVICE: 4301,
  TEAM_SERVICE: 4302,
  LOCATION_SERVICE: 4401,
  ROUTE_SERVICE: 4402,
  RESOURCE_SERVICE: 4501,
  ALLOCATION_SERVICE: 4502,
  NOTIFICATION_SERVICE: 4601,
  ANALYTICS_SERVICE: 4602,
} as const;

export interface ApiMeta {
  correlationId: string;
  timestamp?: string;
}

export interface ApiSuccessResponse<T = unknown> {
  success: true;
  data: T;
  meta: ApiMeta;
}

export interface ApiErrorDetail {
  code: string;
  message: string;
  details?: unknown;
}

export interface ApiErrorResponse {
  success: false;
  error: ApiErrorDetail;
  correlationId: string;
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface JwtUserPayload {
  sub: string;
  email: string;
  role: UserRole;
  fullName: string;
  jti?: string;
  iat?: number;
  exp?: number;
}
