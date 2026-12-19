export const NEXUS_EXCHANGE = 'nexus.events';
export const NEXUS_DLX = 'nexus.dlx';

export const EventType = {
  DEVICE_REGISTERED: 'device.registered',
  DEVICE_STATUS_CHANGED: 'device.status.changed',
  TELEMETRY_RECEIVED: 'telemetry.received',
  TELEMETRY_ANOMALY_DETECTED: 'telemetry.anomaly.detected',
  INCIDENT_CREATED: 'incident.created',
  INCIDENT_VERIFIED: 'incident.verified',
  INCIDENT_SEVERITY_CHANGED: 'incident.severity.changed',
  INCIDENT_STATUS_CHANGED: 'incident.status.changed',
  INCIDENT_RESOLVED: 'incident.resolved',
  RISK_ASSESSMENT_COMPLETED: 'risk.assessment.completed',
  DISPATCH_REQUESTED: 'dispatch.requested',
  DISPATCH_ASSIGNED: 'dispatch.assigned',
  DISPATCH_STATUS_CHANGED: 'dispatch.status.changed',
  TEAM_LOCATION_UPDATED: 'team.location.updated',
  TEAM_AVAILABILITY_CHANGED: 'team.availability.changed',
  LOCATION_ZONE_UPDATED: 'location.zone.updated',
  ROUTE_CALCULATED: 'route.calculated',
  RESOURCE_STOCK_CHANGED: 'resource.stock.changed',
  RESOURCE_LOW_STOCK: 'resource.low_stock',
  ALLOCATION_REQUESTED: 'allocation.requested',
  ALLOCATION_APPROVED: 'allocation.approved',
  ALLOCATION_DEPLOYED: 'allocation.deployed',
  ALLOCATION_RETURNED: 'allocation.returned',
  NOTIFICATION_CREATED: 'notification.created',
  NOTIFICATION_ACKNOWLEDGED: 'notification.acknowledged',
  ANALYTICS_METRICS_UPDATED: 'analytics.metrics.updated',
} as const;

export type NexusEventType = (typeof EventType)[keyof typeof EventType];

export interface TelemetryAnomalyPayload {
  deviceId: string;
  metric: string;
  observedValue: number;
  expectedRange: [number, number];
  anomalyScore: number;
  scenarioId?: string;
}

export interface IncidentCreatedPayload {
  incidentId: string;
  title: string;
  type: string;
  severity: string;
  locationId?: string;
  scenarioId?: string;
}

export interface DispatchAssignedPayload {
  dispatchId: string;
  incidentId: string;
  teamId: string;
  priority: string;
}
