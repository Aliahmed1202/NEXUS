import { IncidentSeverity, IncidentStatus, IncidentType, NotificationPriority } from '@nexus/shared-types';
import { IncidentService } from '../../apps/incident-service/src/domain/services/incident.service';
import { LocationService } from '../../apps/location-service/src/domain/services/location.service';
import { NotificationService } from '../../apps/notification-service/src/domain/services/notification.service';
import { TelemetryGateway } from '../../apps/telemetry-service/src/domain/gateways/telemetry.gateway';
import { TelemetryService } from '../../apps/telemetry-service/src/domain/services/telemetry.service';

describe('Real-Time Features Verification (All 6 Domains)', () => {
  it('Student 1: HTTP Long Polling wakes up immediately when incident version increments', async () => {
    const baseIncident = {
      incidentId: 'INC-LP-1',
      title: 'Substation Alert',
      type: IncidentType.POWER_OUTAGE,
      severity: IncidentSeverity.HIGH,
      status: IncidentStatus.REPORTED,
      version: 1,
      save: jest.fn(async function (this: Record<string, unknown>) {
        return this;
      }),
    };

    const incidentModel = {
      findOne: jest.fn()
        .mockReturnValueOnce({ lean: jest.fn().mockResolvedValue({ ...baseIncident }) })
        .mockResolvedValueOnce(baseIncident),
    };
    const timelineModel = { create: jest.fn() };

    const service = new IncidentService(incidentModel as never, timelineModel as never, {} as never);
    const pollPromise = service.waitForUpdates('INC-LP-1', 1, 2000);

    setTimeout(() => {
      void service.updateStatus('INC-LP-1', { status: IncidentStatus.VERIFIED }, 'op-1');
    }, 30);

    const result = await pollPromise;
    expect(result.updated).toBe(true);
    expect(result.timedOut).toBe(false);
    expect(result.incident.version).toBe(2);
  });

  it('Student 2: TelemetryService broadcasts live readings and anomalies over Socket.IO Gateway', async () => {
    const roomEmit = jest.fn();
    const globalEmit = jest.fn();
    const gateway = new TelemetryGateway();
    gateway.server = {
      to: jest.fn(() => ({ emit: roomEmit })),
      emit: globalEmit,
    } as never;

    const service = new TelemetryService(
      { create: jest.fn(async (d) => d) } as never,
      {} as never,
      { create: jest.fn(async (d) => d) } as never,
      undefined,
      undefined,
      gateway,
    );

    await service.ingest({ deviceId: 'DEV-WS-1', metric: 'temperature', value: 92, unit: 'C' });

    expect(roomEmit).toHaveBeenCalledWith('telemetry:reading', expect.objectContaining({ deviceId: 'DEV-WS-1' }));
    expect(globalEmit).toHaveBeenCalledWith('telemetry:anomaly', expect.objectContaining({ deviceId: 'DEV-WS-1' }));
  });

  it('Student 4: LocationService emits geo-update events for SSE stream on location creation', async () => {
    const locationModel = { create: jest.fn(async (d) => d) };
    const service = new LocationService(locationModel as never, {} as never, {} as never, {} as never);

    const received: unknown[] = [];
    service.geoUpdateEmitter.on('geo-update', (evt) => received.push(evt));

    await service.create({
      name: 'Harbor Sensor Hub',
      zoneId: 'ZONE-02',
      longitude: 31.25,
      latitude: 30.06,
      riskWeight: 0.5,
    });

    expect(received).toHaveLength(1);
  });

  it('Student 6: NotificationService emits personalized notification events for SSE stream', async () => {
    const notifModel = { create: jest.fn(async (d) => d) };
    const deliveryModel = { create: jest.fn() };
    const service = new NotificationService(notifModel as never, {} as never, deliveryModel as never, {} as never);

    const emitted: Array<{ type: string; recipientId: string }> = [];
    service.notificationEmitter.on('notification', (evt) => emitted.push(evt));

    await service.create({
      recipientId: 'user-42',
      title: 'Critical Alert',
      message: 'Dispatch assigned',
      category: 'DISPATCH',
      priority: NotificationPriority.URGENT,
    });

    expect(emitted).toHaveLength(1);
    expect(emitted[0].recipientId).toBe('user-42');
  });
});
