import { Injectable, Optional } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { EventType } from '@nexus/event-contracts';
import { Model } from 'mongoose';
import { EventBusService } from '../../events/event-bus.service';
import { DeviceClient } from '../../integrations/device.client';
import { TelemetryGateway } from '../gateways/telemetry.gateway';
import { IngestTelemetryDto } from '../dto/telemetry.dto';
import { AnomalyEvent, AnomalyEventDocument } from '../schemas/anomaly-event.schema';
import { TelemetryAggregate, TelemetryAggregateDocument } from '../schemas/telemetry-aggregate.schema';
import { TelemetryReading, TelemetryReadingDocument } from '../schemas/telemetry-reading.schema';

const METRIC_BOUNDS: Record<string, [number, number]> = {
  temperature: [0, 50],
  smoke: [0, 300],
  water_level: [0, 2.5],
  air_quality: [0, 150],
  power: [180, 260],
  traffic: [0, 120],
};

@Injectable()
export class TelemetryService {
  constructor(
    @InjectModel(TelemetryReading.name) private readonly readingModel: Model<TelemetryReadingDocument>,
    @InjectModel(TelemetryAggregate.name) private readonly aggregateModel: Model<TelemetryAggregateDocument>,
    @InjectModel(AnomalyEvent.name) private readonly anomalyModel: Model<AnomalyEventDocument>,
    @Optional() private readonly eventBus?: EventBusService,
    @Optional() private readonly deviceClient?: DeviceClient,
    @Optional() private readonly gateway?: TelemetryGateway,
  ) {}

  async ingest(dto: IngestTelemetryDto): Promise<{ reading: TelemetryReading; anomalyDetected: boolean; anomaly?: AnomalyEvent }> {
    const reading = await this.readingModel.create({
      deviceId: dto.deviceId,
      metric: dto.metric,
      value: dto.value,
      unit: dto.unit,
      scenarioId: dto.scenarioId,
      timestamp: new Date(),
    });

    const bounds = METRIC_BOUNDS[dto.metric.toLowerCase()] ?? [0, 100];
    const [min, max] = bounds;
    let anomaly: AnomalyEvent | undefined;
    let anomalyDetected = false;

    if (dto.value < min || dto.value > max) {
      anomalyDetected = true;
      const distance = dto.value < min ? min - dto.value : dto.value - max;
      const span = Math.max(1, max - min);
      const anomalyScore = Math.min(100, Math.round((distance / span) * 100));

      anomaly = await this.anomalyModel.create({
        deviceId: dto.deviceId,
        metric: dto.metric,
        observedValue: dto.value,
        expectedRange: bounds,
        anomalyScore,
        detectedAt: new Date(),
        status: 'DETECTED',
      });
    }

    await this.eventBus?.publish(EventType.TELEMETRY_RECEIVED, {
      deviceId: dto.deviceId,
      metric: dto.metric,
      value: dto.value,
      unit: dto.unit,
      scenarioId: dto.scenarioId,
    });

    this.gateway?.broadcastReading({
      deviceId: dto.deviceId,
      metric: dto.metric,
      value: dto.value,
      unit: dto.unit,
    });

    if (anomalyDetected && anomaly) {
      this.gateway?.broadcastAnomaly({
        deviceId: dto.deviceId,
        metric: dto.metric,
        observedValue: dto.value,
        anomalyScore: anomaly.anomalyScore,
      });
      await this.eventBus?.publish(EventType.TELEMETRY_ANOMALY_DETECTED, {
        deviceId: dto.deviceId,
        metric: dto.metric,
        observedValue: dto.value,
        expectedRange: bounds,
        anomalyScore: anomaly.anomalyScore,
        scenarioId: dto.scenarioId,
      });
    }

    return { reading, anomalyDetected, anomaly };
  }

  async getLatest(): Promise<TelemetryReading[]> {
    return this.readingModel.find().sort({ timestamp: -1 }).limit(50).lean();
  }

  async getByDevice(deviceId: string): Promise<TelemetryReading[]> {
    return this.readingModel.find({ deviceId }).sort({ timestamp: -1 }).limit(100).lean();
  }

  async getAggregates(): Promise<TelemetryAggregate[]> {
    return this.aggregateModel.find().sort({ timestamp: -1 }).limit(50).lean();
  }

  async getAnomalies(): Promise<AnomalyEvent[]> {
    return this.anomalyModel.find().sort({ detectedAt: -1 }).limit(100).lean();
  }

  async getStatistics() {
    const [totalReadings, totalAnomalies] = await Promise.all([
      this.readingModel.countDocuments(),
      this.anomalyModel.countDocuments(),
    ]);
    return { totalReadings, totalAnomalies };
  }
}
