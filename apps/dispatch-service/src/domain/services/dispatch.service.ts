import { Injectable, NotFoundException, Optional, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { EventType } from '@nexus/event-contracts';
import { DispatchStatus } from '@nexus/shared-types';
import { createHmac, randomUUID, timingSafeEqual } from 'crypto';
import { Model } from 'mongoose';
import { EventBusService } from '../../events/event-bus.service';
import { RouteClient } from '../../integrations/route.client';
import { AssignTeamDto, CreateDispatchDto, RequestSupportDto, UpdateDispatchStatusDto } from '../dto/dispatch.dto';
import { DispatchAssignment, DispatchAssignmentDocument } from '../schemas/dispatch-assignment.schema';
import { DispatchHistory, DispatchHistoryDocument } from '../schemas/dispatch-history.schema';
import { DispatchRequest, DispatchRequestDocument } from '../schemas/dispatch-request.schema';

@Injectable()
export class DispatchService {
  constructor(
    @InjectModel(DispatchRequest.name) private readonly dispatchModel: Model<DispatchRequestDocument>,
    @InjectModel(DispatchAssignment.name) private readonly assignmentModel: Model<DispatchAssignmentDocument>,
    @InjectModel(DispatchHistory.name) private readonly historyModel: Model<DispatchHistoryDocument>,
    @Optional() private readonly eventBus?: EventBusService,
    @Optional() private readonly configService?: ConfigService,
    @Optional() private readonly routeClient?: RouteClient,
  ) {}

  async create(dto: CreateDispatchDto, actorId?: string): Promise<DispatchRequest> {
    const dispatchId = `DSP-${randomUUID().slice(0, 8).toUpperCase()}`;
    const created = await this.dispatchModel.create({
      dispatchId,
      incidentId: dto.incidentId,
      priority: dto.priority,
      status: DispatchStatus.PENDING,
      version: 1,
    });

    await this.historyModel.create({
      dispatchId,
      action: 'DISPATCH_CREATED',
      newStatus: DispatchStatus.PENDING,
      actorId,
    });

    await this.eventBus?.publish(EventType.DISPATCH_REQUESTED, {
      dispatchId,
      incidentId: dto.incidentId,
      priority: dto.priority,
    });

    return created;
  }

  async findAll(): Promise<DispatchRequest[]> {
    return this.dispatchModel.find().sort({ createdAt: -1 }).limit(100).lean();
  }

  async findOne(dispatchId: string): Promise<DispatchRequest> {
    const item = await this.dispatchModel.findOne({ dispatchId }).lean();
    if (!item) {
      throw new NotFoundException({ code: 'DISPATCH_NOT_FOUND', message: `Dispatch '${dispatchId}' not found.` });
    }
    return item;
  }

  async assignTeam(dispatchId: string, dto: AssignTeamDto, actorId?: string): Promise<DispatchRequest> {
    const doc = await this.dispatchModel.findOne({ dispatchId });
    if (!doc) {
      throw new NotFoundException({ code: 'DISPATCH_NOT_FOUND', message: `Dispatch '${dispatchId}' not found.` });
    }

    const previousStatus = doc.status;
    doc.assignedTeamId = dto.teamId;
    doc.status = DispatchStatus.ASSIGNED;
    doc.version += 1;
    const saved = await doc.save();

    await this.assignmentModel.create({ dispatchId, teamId: dto.teamId, assignedBy: actorId });
    await this.historyModel.create({
      dispatchId,
      action: 'TEAM_ASSIGNED',
      previousStatus,
      newStatus: DispatchStatus.ASSIGNED,
      actorId,
    });

    await this.eventBus?.publish(EventType.DISPATCH_ASSIGNED, {
      dispatchId,
      incidentId: doc.incidentId,
      teamId: dto.teamId,
      priority: doc.priority,
    });

    return saved;
  }

  async updateStatus(dispatchId: string, dto: UpdateDispatchStatusDto, actorId?: string): Promise<DispatchRequest> {
    const doc = await this.dispatchModel.findOne({ dispatchId });
    if (!doc) {
      throw new NotFoundException({ code: 'DISPATCH_NOT_FOUND', message: `Dispatch '${dispatchId}' not found.` });
    }

    const previousStatus = doc.status;
    doc.status = dto.status;
    doc.version += 1;

    if (dto.status === DispatchStatus.ACCEPTED) doc.acceptedAt = new Date();
    if (dto.status === DispatchStatus.ON_SITE) {
      doc.onSiteAt = new Date();
      if (doc.createdAt) {
        doc.responseDurationSeconds = Math.max(0, Math.round((doc.onSiteAt.getTime() - doc.createdAt.getTime()) / 1000));
      }
    }
    if (dto.status === DispatchStatus.COMPLETED) doc.completedAt = new Date();

    const saved = await doc.save();
    await this.historyModel.create({
      dispatchId,
      action: 'STATUS_UPDATED',
      previousStatus,
      newStatus: dto.status,
      actorId,
    });

    await this.eventBus?.publish(EventType.DISPATCH_STATUS_CHANGED, {
      dispatchId,
      incidentId: doc.incidentId,
      previousStatus,
      newStatus: dto.status,
    });

    return saved;
  }

  async verifyAndRecordAllocationWebhook(
    payload: Record<string, unknown>,
    timestamp: string,
    signature: string,
    eventType = 'allocation.approved',
  ): Promise<{ accepted: boolean; eventType: string }> {
    const tsMs = Number(timestamp);
    if (!Number.isFinite(tsMs) || Math.abs(Date.now() - tsMs) > 5 * 60 * 1000) {
      throw new UnauthorizedException({
        code: 'WEBHOOK_TIMESTAMP_EXPIRED',
        message: 'Webhook timestamp is missing or outside the 5-minute replay window.',
      });
    }

    const secret =
      this.configService?.get<string>('WEBHOOK_SECRET') ?? 'dev-webhook-secret-change-me-32chars';
    const expected = createHmac('sha256', secret)
      .update(`${timestamp}.${JSON.stringify(payload)}`)
      .digest('hex');

    const sigBuf = Buffer.from(signature ?? '');
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
      throw new UnauthorizedException({
        code: 'INVALID_WEBHOOK_SIGNATURE',
        message: 'Webhook HMAC signature verification failed.',
      });
    }

    const dispatchId = String(payload.dispatchId ?? 'UNSPECIFIED');
    await this.historyModel.create({
      dispatchId,
      action: `ALLOCATION_WEBHOOK:${eventType}`,
      actorId: 'allocation-service-webhook',
    });

    return { accepted: true, eventType };
  }

  async requestSupport(dispatchId: string, dto: RequestSupportDto, actorId?: string): Promise<DispatchRequest> {
    const updated = await this.dispatchModel.findOneAndUpdate(
      { dispatchId },
      { $addToSet: { supportTeams: dto.teamId }, $inc: { version: 1 } },
      { new: true },
    ).lean();
    if (!updated) {
      throw new NotFoundException({ code: 'DISPATCH_NOT_FOUND', message: `Dispatch '${dispatchId}' not found.` });
    }
    await this.historyModel.create({ dispatchId, action: `SUPPORT_REQUESTED:${dto.teamId}`, actorId });
    return updated;
  }

  async getStatistics() {
    const [total, pending, active, completed] = await Promise.all([
      this.dispatchModel.countDocuments(),
      this.dispatchModel.countDocuments({ status: DispatchStatus.PENDING }),
      this.dispatchModel.countDocuments({ status: { $in: [DispatchStatus.ASSIGNED, DispatchStatus.ACCEPTED, DispatchStatus.EN_ROUTE, DispatchStatus.ON_SITE] } }),
      this.dispatchModel.countDocuments({ status: DispatchStatus.COMPLETED }),
    ]);
    return { total, pending, active, completed };
  }
}
