import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createEventEnvelope, DomainEventEnvelope, EventType, TelemetryAnomalyPayload } from '@nexus/event-contracts';
import { IncidentSeverity, IncidentStatus, RiskLevel } from '@nexus/shared-types';
import { AllocationService } from '../../apps/allocation-service/src/domain/services/allocation.service';
import { AnalyticsService } from '../../apps/analytics-service/src/domain/services/analytics.service';
import { DispatchService } from '../../apps/dispatch-service/src/domain/services/dispatch.service';
import { IncidentService } from '../../apps/incident-service/src/domain/services/incident.service';
import { NotificationService } from '../../apps/notification-service/src/domain/services/notification.service';
import { RiskService } from '../../apps/risk-service/src/domain/services/risk.service';
import { TelemetryService } from '../../apps/telemetry-service/src/domain/services/telemetry.service';

describe('Cross-Domain Integration Workflows', () => {
  it('Workflow 1: Telemetry anomaly -> Incident creation -> Explainable Risk Assessment', async () => {
    const publishedEvents: Array<{ type: string; payload: unknown }> = [];
    const mockBus = {
      publish: jest.fn(async (type: string, payload: unknown) => {
        publishedEvents.push({ type, payload });
        return true;
      }),
      subscribe: jest.fn(),
    };

    const telemetryService = new TelemetryService(
      { create: jest.fn(async (d) => d) } as never,
      {} as never,
      { create: jest.fn(async (d) => d) } as never,
      mockBus as never,
    );

    const telemetryResult = await telemetryService.ingest({
      deviceId: 'DEV-SMOKE-01',
      metric: 'smoke',
      value: 580,
      unit: 'ppm',
      scenarioId: 'SCEN-A',
    });

    expect(telemetryResult.anomalyDetected).toBe(true);
    const anomalyEvt = publishedEvents.find((e) => e.type === EventType.TELEMETRY_ANOMALY_DETECTED);
    expect(anomalyEvt).toBeDefined();

    const incidentService = new IncidentService(
      {
        findOne: jest.fn().mockReturnValue({ lean: jest.fn().mockResolvedValue(null) }),
        create: jest.fn(async (d) => ({ ...d, status: IncidentStatus.REPORTED })),
      } as never,
      { create: jest.fn() } as never,
      { create: jest.fn() } as never,
      mockBus as never,
    );

    const envelope = createEventEnvelope(
      EventType.TELEMETRY_ANOMALY_DETECTED,
      'telemetry-service',
      anomalyEvt!.payload as TelemetryAnomalyPayload,
    ) as DomainEventEnvelope<TelemetryAnomalyPayload>;

    const incidentResult = await incidentService.handleTelemetryAnomaly(envelope);
    expect(incidentResult.incident.source).toBe('SENSOR');
    expect(incidentResult.incident.scenarioId).toBe('SCEN-A');

    const riskService = new RiskService(
      { create: jest.fn(async (d) => d) } as never,
      {} as never,
      {} as never,
      { create: jest.fn() } as never,
      mockBus as never,
    );

    const risk = await riskService.assess({
      incidentId: incidentResult.incident.incidentId,
      severity: IncidentSeverity.CRITICAL,
      sensorDeviation: 90,
      zoneRiskWeight: 70,
    });

    expect(risk.riskLevel).toBe(RiskLevel.CRITICAL);
    expect(risk.requiresHumanReview).toBe(true);
  });

  it('Workflow 2: AllocationService HMAC webhook -> DispatchService signature & replay verification', async () => {
    const config = {
      get: jest.fn((_key: string, fallback?: string) => fallback ?? 'dev-webhook-secret-change-me-32chars'),
    } as unknown as ConfigService;

    const allocationService = new AllocationService(
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      config,
    );
    const dispatchService = new DispatchService(
      {} as never,
      {} as never,
      { create: jest.fn() } as never,
      undefined,
      config,
    );

    const payload = { allocationId: 'ALC-99', dispatchId: 'DSP-99', status: 'APPROVED' };
    const ts = String(Date.now());
    const sig = allocationService.signWebhookPayload(payload, ts);

    const accepted = await dispatchService.verifyAndRecordAllocationWebhook(payload, ts, sig, EventType.ALLOCATION_APPROVED);
    expect(accepted.accepted).toBe(true);

    await expect(
      dispatchService.verifyAndRecordAllocationWebhook(payload, ts, 'tampered-signature'),
    ).rejects.toThrow(UnauthorizedException);

    const expiredTs = String(Date.now() - 10 * 60 * 1000);
    await expect(
      dispatchService.verifyAndRecordAllocationWebhook(payload, expiredTs, sig),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('Workflow 3: NotificationService and AnalyticsService consume domain events idempotently', async () => {
    const notifModel = {
      findOne: jest.fn().mockReturnValue({ lean: jest.fn().mockResolvedValue(null) }),
      create: jest.fn(async (d) => d),
    };
    const notificationService = new NotificationService(
      notifModel as never,
      {} as never,
      { create: jest.fn() } as never,
      {} as never,
    );

    const envelope = createEventEnvelope(EventType.INCIDENT_CREATED, 'incident-service', {
      incidentId: 'INC-555',
    });
    await notificationService.handleDomainEvent(envelope);
    expect(notifModel.create).toHaveBeenCalledWith(
      expect.objectContaining({ deduplicationKey: envelope.eventId }),
    );

    const eventModel = {
      findOne: jest.fn()
        .mockReturnValueOnce({ lean: jest.fn().mockResolvedValue(null) })
        .mockReturnValueOnce({ lean: jest.fn().mockResolvedValue({ eventId: envelope.eventId }) }),
      create: jest.fn(),
    };
    const dailyModel = { updateOne: jest.fn() };
    const analyticsService = new AnalyticsService(
      eventModel as never,
      dailyModel as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
    );

    const first = await analyticsService.recordDomainEvent(envelope);
    const second = await analyticsService.recordDomainEvent(envelope);
    expect(first.recorded).toBe(true);
    expect(second.recorded).toBe(false);
    expect(dailyModel.updateOne).toHaveBeenCalledTimes(1);
  });
});
