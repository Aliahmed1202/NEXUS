import { TelemetryService } from '../src/domain/services/telemetry.service';

describe('TelemetryService', () => {
  it('detects anomaly when temperature reading exceeds threshold', async () => {
    const readingModel = { create: jest.fn(async (d) => d) };
    const aggregateModel = {};
    const anomalyModel = { create: jest.fn(async (d) => d) };

    const service = new TelemetryService(
      readingModel as never,
      aggregateModel as never,
      anomalyModel as never,
    );

    const normal = await service.ingest({ deviceId: 'DEV-1', metric: 'temperature', value: 24, unit: 'C' });
    expect(normal.anomalyDetected).toBe(false);

    const abnormal = await service.ingest({ deviceId: 'DEV-1', metric: 'temperature', value: 85, unit: 'C' });
    expect(abnormal.anomalyDetected).toBe(true);
    expect(abnormal.anomaly?.anomalyScore).toBeGreaterThan(0);
    expect(anomalyModel.create).toHaveBeenCalled();
  });
});
