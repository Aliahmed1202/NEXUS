import { Injectable, NotFoundException, OnModuleInit, Optional } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { DomainEventEnvelope, EventType } from '@nexus/event-contracts';
import { randomUUID } from 'crypto';
import { Model } from 'mongoose';
import { EventBusService } from '../../events/event-bus.service';
import { GenerateReportDto } from '../dto/analytics.dto';
import { AnalyticsEvent, AnalyticsEventDocument } from '../schemas/analytics-event.schema';
import { DailyMetric, DailyMetricDocument } from '../schemas/daily-metric.schema';
import {
  IncidentMetric,
  IncidentMetricDocument,
  ResourceMetric,
  ResourceMetricDocument,
  ResponseMetric,
  ResponseMetricDocument,
  TelemetryMetric,
  TelemetryMetricDocument,
} from '../schemas/domain-metrics.schema';
import { GeneratedReport, GeneratedReportDocument } from '../schemas/generated-report.schema';

@Injectable()
export class AnalyticsService implements OnModuleInit {
  constructor(
    @InjectModel(AnalyticsEvent.name) private readonly eventModel: Model<AnalyticsEventDocument>,
    @InjectModel(DailyMetric.name) private readonly dailyModel: Model<DailyMetricDocument>,
    @InjectModel(IncidentMetric.name) private readonly incidentMetricModel: Model<IncidentMetricDocument>,
    @InjectModel(ResponseMetric.name) private readonly responseMetricModel: Model<ResponseMetricDocument>,
    @InjectModel(ResourceMetric.name) private readonly resourceMetricModel: Model<ResourceMetricDocument>,
    @InjectModel(TelemetryMetric.name) private readonly telemetryMetricModel: Model<TelemetryMetricDocument>,
    @InjectModel(GeneratedReport.name) private readonly reportModel: Model<GeneratedReportDocument>,
    @Optional() private readonly eventBus?: EventBusService,
  ) {}

  async onModuleInit(): Promise<void> {
    if (this.eventBus) {
      await this.eventBus.subscribe('analytics-service.events', ['#'], async (envelope) => {
        await this.recordDomainEvent(envelope);
      });
    }
  }

  async recordDomainEvent(envelope: DomainEventEnvelope): Promise<{ recorded: boolean }> {
    const existing = await this.eventModel.findOne({ eventId: envelope.eventId }).lean();
    if (existing) {
      return { recorded: false };
    }

    await this.eventModel.create({
      eventId: envelope.eventId,
      eventType: envelope.eventType,
      source: envelope.source,
      payload: envelope.payload,
      recordedAt: new Date(envelope.timestamp),
    });

    const today = new Date().toISOString().slice(0, 10);
    const inc: Record<string, number> = {};
    if (envelope.eventType === EventType.INCIDENT_CREATED) inc.incidentCount = 1;
    if (envelope.eventType === EventType.INCIDENT_RESOLVED) inc.resolvedCount = 1;
    if (envelope.eventType === EventType.TELEMETRY_ANOMALY_DETECTED) inc.anomalyCount = 1;

    if (Object.keys(inc).length > 0) {
      await this.dailyModel.updateOne({ date: today }, { $inc: inc }, { upsert: true });
    }

    return { recorded: true };
  }

  async getOverview() {
    const [totalEvents, recentDaily] = await Promise.all([
      this.eventModel.countDocuments(),
      this.dailyModel.findOne().sort({ date: -1 }).lean(),
    ]);

    return {
      totalEventsProcessed: totalEvents,
      activeIncidents: recentDaily?.incidentCount ?? 0,
      resolvedIncidents: recentDaily?.resolvedCount ?? 0,
      anomaliesDetected: recentDaily?.anomalyCount ?? 0,
      avgResponseTimeMinutes: recentDaily?.avgResponseTimeMinutes ?? 0,
      generatedAt: new Date().toISOString(),
    };
  }

  async getIncidentMetrics(): Promise<IncidentMetric[]> {
    return this.incidentMetricModel.find().lean();
  }

  async getResponseMetrics(): Promise<ResponseMetric[]> {
    return this.responseMetricModel.find().lean();
  }

  async getResourceMetrics(): Promise<ResourceMetric[]> {
    return this.resourceMetricModel.find().lean();
  }

  async getTelemetryMetrics(): Promise<TelemetryMetric[]> {
    return this.telemetryMetricModel.find().lean();
  }

  async getTrends(): Promise<DailyMetric[]> {
    return this.dailyModel.find().sort({ date: -1 }).limit(30).lean();
  }

  async listReports(): Promise<GeneratedReport[]> {
    return this.reportModel.find().sort({ createdAt: -1 }).limit(50).lean();
  }

  async generateReport(dto: GenerateReportDto, actorId?: string): Promise<GeneratedReport> {
    const overview = await this.getOverview();
    const reportId = `RPT-${randomUUID().slice(0, 8).toUpperCase()}`;
    return this.reportModel.create({
      reportId,
      reportType: dto.reportType,
      title: dto.title ?? `${dto.reportType} Report`,
      summaryData: overview,
      generatedBy: actorId,
    });
  }

  async getReport(reportId: string): Promise<GeneratedReport> {
    const report = await this.reportModel.findOne({ reportId }).lean();
    if (!report) {
      throw new NotFoundException({ code: 'REPORT_NOT_FOUND', message: `Report '${reportId}' not found.` });
    }
    return report;
  }
}
