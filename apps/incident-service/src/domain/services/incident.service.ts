import { Injectable, NotFoundException, OnModuleInit, Optional } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { DomainEventEnvelope, EventType, TelemetryAnomalyPayload } from '@nexus/event-contracts';
import { IncidentSeverity, IncidentStatus, IncidentType, PaginatedResult } from '@nexus/shared-types';
import { randomUUID } from 'crypto';
import { EventEmitter } from 'events';
import { Model } from 'mongoose';
import { EventBusService } from '../../events/event-bus.service';
import { RiskClient } from '../../integrations/risk.client';
import {
  CreateIncidentDto,
  CreateIncidentNoteDto,
  ListIncidentsQueryDto,
  UpdateIncidentDto,
  UpdateIncidentStatusDto,
} from '../dto/incident.dto';
import { IncidentNote, IncidentNoteDocument } from '../schemas/incident-note.schema';
import { IncidentTimeline, IncidentTimelineDocument } from '../schemas/incident-timeline.schema';
import { Incident, IncidentDocument } from '../schemas/incident.schema';

@Injectable()
export class IncidentService implements OnModuleInit {
  private readonly updateEmitter = new EventEmitter();

  constructor(
    @InjectModel(Incident.name) private readonly incidentModel: Model<IncidentDocument>,
    @InjectModel(IncidentTimeline.name) private readonly timelineModel: Model<IncidentTimelineDocument>,
    @InjectModel(IncidentNote.name) private readonly noteModel: Model<IncidentNoteDocument>,
    @Optional() private readonly eventBus?: EventBusService,
    @Optional() private readonly riskClient?: RiskClient,
  ) {
    this.updateEmitter.setMaxListeners(200);
  }

  async onModuleInit(): Promise<void> {
    if (this.eventBus) {
      await this.eventBus.subscribe(
        'incident-service.events',
        [EventType.TELEMETRY_ANOMALY_DETECTED],
        async (envelope) => {
          await this.handleTelemetryAnomaly(
            envelope as unknown as DomainEventEnvelope<TelemetryAnomalyPayload>,
          );
        },
      );
    }
  }

  async handleTelemetryAnomaly(
    envelope: DomainEventEnvelope<TelemetryAnomalyPayload>,
  ): Promise<{ incident: Incident; possibleDuplicate: boolean }> {
    const p = envelope.payload;
    const severity =
      p.anomalyScore >= 80
        ? IncidentSeverity.CRITICAL
        : p.anomalyScore >= 50
          ? IncidentSeverity.HIGH
          : IncidentSeverity.MODERATE;

    return this.create(
      {
        title: `Sensor Anomaly: ${p.metric} on ${p.deviceId}`,
        description: `Observed value ${p.observedValue} outside expected range [${p.expectedRange.join(', ')}] (score: ${p.anomalyScore}).`,
        type: IncidentType.ENVIRONMENTAL_HAZARD,
        severity,
        source: 'SENSOR',
        sourceDeviceId: p.deviceId,
        scenarioId: p.scenarioId,
      },
      'telemetry-event-consumer',
    );
  }

  async create(dto: CreateIncidentDto, actorId?: string): Promise<{ incident: Incident; possibleDuplicate: boolean }> {
    const duplicateWindowStart = new Date(Date.now() - 10 * 60 * 1000);
    const possibleDuplicate = Boolean(
      await this.incidentModel.findOne({
        type: dto.type,
        locationId: dto.locationId,
        status: { $nin: [IncidentStatus.RESOLVED, IncidentStatus.CLOSED, IncidentStatus.CANCELLED] },
        createdAt: { $gte: duplicateWindowStart },
      }).lean(),
    );

    const incidentId = `INC-${randomUUID().slice(0, 8).toUpperCase()}`;
    const created = await this.incidentModel.create({
      incidentId,
      title: dto.title.trim(),
      description: dto.description.trim(),
      type: dto.type,
      severity: dto.severity,
      status: IncidentStatus.REPORTED,
      locationId: dto.locationId,
      coordinates: dto.coordinates,
      source: dto.source ?? 'MANUAL',
      sourceDeviceId: dto.sourceDeviceId,
      scenarioId: dto.scenarioId,
      isSimulated: Boolean(dto.scenarioId || dto.source === 'SIMULATION'),
      createdBy: actorId,
      version: 1,
    });

    await this.timelineModel.create({
      incidentId,
      eventType: 'INCIDENT_CREATED',
      newStatus: IncidentStatus.REPORTED,
      description: `Incident reported: ${created.title}`,
      actorId,
      timestamp: new Date(),
    });

    this.emitIncidentUpdate(created);
    await this.eventBus?.publish(EventType.INCIDENT_CREATED, {
      incidentId,
      title: created.title,
      type: created.type,
      severity: created.severity,
      locationId: created.locationId,
      scenarioId: created.scenarioId,
    });
    await this.riskClient?.assessIncident({ incidentId, severity: created.severity });
    return { incident: created, possibleDuplicate };
  }

  async findAll(query: ListIncidentsQueryDto): Promise<PaginatedResult<Incident>> {
    const filter: Record<string, unknown> = {};
    if (query.type) filter.type = query.type;
    if (query.severity) filter.severity = query.severity;
    if (query.status) filter.status = query.status;
    if (query.locationId) filter.locationId = query.locationId;
    if (query.scenarioId) filter.scenarioId = query.scenarioId;
    if (query.search) {
      const regex = new RegExp(query.search.trim(), 'i');
      filter.$or = [{ title: regex }, { description: regex }, { incidentId: regex }];
    }

    const skip = (query.page - 1) * query.limit;
    const [items, total] = await Promise.all([
      this.incidentModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(query.limit).lean(),
      this.incidentModel.countDocuments(filter),
    ]);

    return {
      items,
      total,
      page: query.page,
      limit: query.limit,
      totalPages: Math.ceil(total / query.limit),
    };
  }

  async findOne(incidentId: string): Promise<Incident> {
    const incident = await this.incidentModel.findOne({ incidentId }).lean();
    if (!incident) {
      throw new NotFoundException({ code: 'INCIDENT_NOT_FOUND', message: `Incident '${incidentId}' not found.` });
    }
    return incident;
  }

  async update(incidentId: string, dto: UpdateIncidentDto, actorId?: string): Promise<Incident> {
    const updated = await this.incidentModel.findOneAndUpdate(
      { incidentId },
      { $set: dto, $inc: { version: 1 } },
      { new: true },
    ).lean();

    if (!updated) {
      throw new NotFoundException({ code: 'INCIDENT_NOT_FOUND', message: `Incident '${incidentId}' not found.` });
    }

    await this.timelineModel.create({
      incidentId,
      eventType: 'INCIDENT_UPDATED',
      description: 'Incident details updated',
      actorId,
      timestamp: new Date(),
    });

    this.emitIncidentUpdate(updated);
    return updated;
  }

  async updateStatus(incidentId: string, dto: UpdateIncidentStatusDto, actorId?: string): Promise<Incident> {
    const existing = await this.incidentModel.findOne({ incidentId });
    if (!existing) {
      throw new NotFoundException({ code: 'INCIDENT_NOT_FOUND', message: `Incident '${incidentId}' not found.` });
    }

    const previousStatus = existing.status;
    existing.status = dto.status;
    existing.version += 1;
    if (dto.status === IncidentStatus.RESOLVED || dto.status === IncidentStatus.CLOSED) {
      existing.resolvedAt = new Date();
    }
    const saved = await existing.save();

    await this.timelineModel.create({
      incidentId,
      eventType: 'STATUS_CHANGED',
      previousStatus,
      newStatus: dto.status,
      description: dto.reason ?? `Status changed from ${previousStatus} to ${dto.status}`,
      actorId,
      timestamp: new Date(),
    });

    this.emitIncidentUpdate(saved);
    await this.eventBus?.publish(EventType.INCIDENT_STATUS_CHANGED, {
      incidentId,
      previousStatus,
      newStatus: dto.status,
    });
    if (dto.status === IncidentStatus.RESOLVED) {
      await this.eventBus?.publish(EventType.INCIDENT_RESOLVED, { incidentId, resolvedAt: saved.resolvedAt });
    }
    return saved;
  }

  async addNote(incidentId: string, dto: CreateIncidentNoteDto, actorId = 'system'): Promise<IncidentNote> {
    await this.findOne(incidentId);
    const note = await this.noteModel.create({
      incidentId,
      authorId: actorId,
      content: dto.content.trim(),
    });

    await this.timelineModel.create({
      incidentId,
      eventType: 'NOTE_ADDED',
      description: `Operator note added`,
      actorId,
      timestamp: new Date(),
    });

    return note;
  }

  async getTimeline(incidentId: string): Promise<IncidentTimeline[]> {
    await this.findOne(incidentId);
    return this.timelineModel.find({ incidentId }).sort({ timestamp: -1 }).lean();
  }

  async getStatistics() {
    const [total, active, critical] = await Promise.all([
      this.incidentModel.countDocuments(),
      this.incidentModel.countDocuments({
        status: { $nin: [IncidentStatus.RESOLVED, IncidentStatus.CLOSED, IncidentStatus.CANCELLED] },
      }),
      this.incidentModel.countDocuments({
        severity: IncidentSeverity.CRITICAL,
        status: { $nin: [IncidentStatus.RESOLVED, IncidentStatus.CLOSED, IncidentStatus.CANCELLED] },
      }),
    ]);

    return { total, active, critical, resolved: total - active };
  }

  /**
   * HTTP Long Polling: holds until incident.version > sinceVersion or timeoutMs expires.
   */
  async waitForUpdates(
    incidentId: string,
    sinceVersion: number,
    timeoutMs: number,
  ): Promise<{ updated: boolean; timedOut: boolean; incident: Incident }> {
    const current = await this.findOne(incidentId);
    if (current.version > sinceVersion) {
      return { updated: true, timedOut: false, incident: current };
    }

    return new Promise((resolve) => {
      const eventKey = `incident:${incidentId}`;

      const onUpdate = (updatedIncident: Incident) => {
        if (updatedIncident.version > sinceVersion) {
          clearTimeout(timer);
          this.updateEmitter.off(eventKey, onUpdate);
          resolve({ updated: true, timedOut: false, incident: updatedIncident });
        }
      };

      const timer = setTimeout(() => {
        this.updateEmitter.off(eventKey, onUpdate);
        resolve({ updated: false, timedOut: true, incident: current });
      }, timeoutMs);

      this.updateEmitter.on(eventKey, onUpdate);
    });
  }

  private emitIncidentUpdate(incident: Incident): void {
    this.updateEmitter.emit(`incident:${incident.incidentId}`, incident);
  }
}
