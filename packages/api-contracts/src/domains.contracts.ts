import {
  AllocationStatus,
  DeviceStatus,
  DeviceType,
  DispatchStatus,
  IncidentSeverity,
  IncidentStatus,
  IncidentType,
  NotificationPriority,
  RiskLevel,
  TeamStatus,
  TeamType,
} from '@nexus/shared-types';

export interface GeoCoordinates {
  type: 'Point';
  coordinates: [number, number]; // [longitude, latitude]
}

export interface CreateIncidentRequest {
  title: string;
  description: string;
  type: IncidentType;
  severity: IncidentSeverity;
  locationId?: string;
  coordinates?: GeoCoordinates;
  source?: 'MANUAL' | 'SENSOR' | 'SIMULATION';
  sourceDeviceId?: string;
  scenarioId?: string;
}

export interface IncidentContract {
  incidentId: string;
  title: string;
  description: string;
  type: IncidentType;
  severity: IncidentSeverity;
  status: IncidentStatus;
  locationId?: string;
  coordinates?: GeoCoordinates;
  assignedTeamId?: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface RiskFactor {
  name: string;
  contribution: number;
}

export interface RiskAssessmentRequest {
  incidentId: string;
  severity: IncidentSeverity;
  sensorDeviation?: number;
  zoneRiskWeight?: number;
}

export interface RiskAssessmentContract {
  assessmentId: string;
  incidentId: string;
  riskScore: number;
  riskLevel: RiskLevel;
  modelVersion: string;
  factors: RiskFactor[];
  requiresHumanReview: boolean;
  createdAt: string;
}

export interface DeviceContract {
  deviceId: string;
  name: string;
  type: DeviceType;
  status: DeviceStatus;
  locationId?: string;
  batteryLevel?: number;
  lastHeartbeatAt?: string;
}

export interface TelemetryReadingRequest {
  deviceId: string;
  metric: string;
  value: number;
  unit: string;
  timestamp?: string;
  scenarioId?: string;
}

export interface DispatchRequestContract {
  dispatchId: string;
  incidentId: string;
  assignedTeamId?: string;
  status: DispatchStatus;
  priority: IncidentSeverity;
  createdAt: string;
}

export interface ResponseTeamContract {
  teamId: string;
  name: string;
  type: TeamType;
  status: TeamStatus;
  zoneId?: string;
  coordinates?: GeoCoordinates;
}

export interface LocationContract {
  locationId: string;
  name: string;
  zoneId: string;
  coordinates: GeoCoordinates;
}

export interface RouteCalculationRequest {
  origin: [number, number];
  destination: [number, number];
  avoidRestrictedZones?: boolean;
}

export interface ResourceContract {
  resourceId: string;
  name: string;
  category: string;
  availableQuantity: number;
  reservedQuantity: number;
  deployedQuantity: number;
}

export interface AllocationContract {
  allocationId: string;
  dispatchId: string;
  resourceId: string;
  quantity: number;
  status: AllocationStatus;
}

export interface NotificationContract {
  notificationId: string;
  recipientId: string;
  title: string;
  message: string;
  priority: NotificationPriority;
  read: boolean;
  acknowledged: boolean;
  createdAt: string;
}

export interface AnalyticsOverviewContract {
  activeIncidents: number;
  criticalIncidents: number;
  onlineSensors: number;
  availableTeams: number;
  allocatedResources: number;
  averageResponseTimeMinutes: number;
}

export interface ServiceHealthStatus {
  service: string;
  owner: string;
  port: number;
  status: 'UP' | 'DOWN' | 'DEGRADED';
  database?: string;
  uptimeSeconds?: number;
  responseTimeMs: number;
  checkedAt: string;
}
