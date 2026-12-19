import { SERVICE_PORTS } from '@nexus/shared-types';

export interface RegisteredService {
  key: string;
  name: string;
  owner: string;
  envVar: string;
  defaultUrl: string;
  port: number;
  database: string;
}

export const BACKEND_SERVICES: RegisteredService[] = [
  {
    key: 'auth',
    name: 'auth-service',
    owner: 'Shared',
    envVar: 'AUTH_SERVICE_URL',
    defaultUrl: `http://localhost:${SERVICE_PORTS.AUTH_SERVICE}`,
    port: SERVICE_PORTS.AUTH_SERVICE,
    database: 'nexus_auth_db',
  },
  {
    key: 'incidents',
    name: 'incident-service',
    owner: 'Student 1',
    envVar: 'INCIDENT_SERVICE_URL',
    defaultUrl: `http://localhost:${SERVICE_PORTS.INCIDENT_SERVICE}`,
    port: SERVICE_PORTS.INCIDENT_SERVICE,
    database: 'nexus_incidents_db',
  },
  {
    key: 'risks',
    name: 'risk-service',
    owner: 'Student 1',
    envVar: 'RISK_SERVICE_URL',
    defaultUrl: `http://localhost:${SERVICE_PORTS.RISK_SERVICE}`,
    port: SERVICE_PORTS.RISK_SERVICE,
    database: 'nexus_risk_db',
  },
  {
    key: 'devices',
    name: 'device-service',
    owner: 'Student 2',
    envVar: 'DEVICE_SERVICE_URL',
    defaultUrl: `http://localhost:${SERVICE_PORTS.DEVICE_SERVICE}`,
    port: SERVICE_PORTS.DEVICE_SERVICE,
    database: 'nexus_devices_db',
  },
  {
    key: 'telemetry',
    name: 'telemetry-service',
    owner: 'Student 2',
    envVar: 'TELEMETRY_SERVICE_URL',
    defaultUrl: `http://localhost:${SERVICE_PORTS.TELEMETRY_SERVICE}`,
    port: SERVICE_PORTS.TELEMETRY_SERVICE,
    database: 'nexus_telemetry_db',
  },
  {
    key: 'dispatch',
    name: 'dispatch-service',
    owner: 'Student 3',
    envVar: 'DISPATCH_SERVICE_URL',
    defaultUrl: `http://localhost:${SERVICE_PORTS.DISPATCH_SERVICE}`,
    port: SERVICE_PORTS.DISPATCH_SERVICE,
    database: 'nexus_dispatch_db',
  },
  {
    key: 'teams',
    name: 'team-service',
    owner: 'Student 3',
    envVar: 'TEAM_SERVICE_URL',
    defaultUrl: `http://localhost:${SERVICE_PORTS.TEAM_SERVICE}`,
    port: SERVICE_PORTS.TEAM_SERVICE,
    database: 'nexus_teams_db',
  },
  {
    key: 'locations',
    name: 'location-service',
    owner: 'Student 4',
    envVar: 'LOCATION_SERVICE_URL',
    defaultUrl: `http://localhost:${SERVICE_PORTS.LOCATION_SERVICE}`,
    port: SERVICE_PORTS.LOCATION_SERVICE,
    database: 'nexus_locations_db',
  },
  {
    key: 'routes',
    name: 'route-service',
    owner: 'Student 4',
    envVar: 'ROUTE_SERVICE_URL',
    defaultUrl: `http://localhost:${SERVICE_PORTS.ROUTE_SERVICE}`,
    port: SERVICE_PORTS.ROUTE_SERVICE,
    database: 'nexus_routes_db',
  },
  {
    key: 'resources',
    name: 'resource-service',
    owner: 'Student 5',
    envVar: 'RESOURCE_SERVICE_URL',
    defaultUrl: `http://localhost:${SERVICE_PORTS.RESOURCE_SERVICE}`,
    port: SERVICE_PORTS.RESOURCE_SERVICE,
    database: 'nexus_resources_db',
  },
  {
    key: 'allocations',
    name: 'allocation-service',
    owner: 'Student 5',
    envVar: 'ALLOCATION_SERVICE_URL',
    defaultUrl: `http://localhost:${SERVICE_PORTS.ALLOCATION_SERVICE}`,
    port: SERVICE_PORTS.ALLOCATION_SERVICE,
    database: 'nexus_allocations_db',
  },
  {
    key: 'notifications',
    name: 'notification-service',
    owner: 'Student 6',
    envVar: 'NOTIFICATION_SERVICE_URL',
    defaultUrl: `http://localhost:${SERVICE_PORTS.NOTIFICATION_SERVICE}`,
    port: SERVICE_PORTS.NOTIFICATION_SERVICE,
    database: 'nexus_notifications_db',
  },
  {
    key: 'analytics',
    name: 'analytics-service',
    owner: 'Student 6',
    envVar: 'ANALYTICS_SERVICE_URL',
    defaultUrl: `http://localhost:${SERVICE_PORTS.ANALYTICS_SERVICE}`,
    port: SERVICE_PORTS.ANALYTICS_SERVICE,
    database: 'nexus_analytics_db',
  },
];
