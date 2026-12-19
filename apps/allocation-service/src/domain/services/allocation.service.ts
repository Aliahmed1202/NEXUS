import { ConflictException, Injectable, NotFoundException, Optional } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { EventType } from '@nexus/event-contracts';
import { AllocationStatus } from '@nexus/shared-types';
import { createHmac, randomUUID, timingSafeEqual } from 'crypto';
import { Model } from 'mongoose';
import { EventBusService } from '../../events/event-bus.service';
import { CreateAllocationDto, DispatchWebhookDto } from '../dto/allocation.dto';
import { AllocationHistory, AllocationHistoryDocument } from '../schemas/allocation-history.schema';
import { AllocationRequest, AllocationRequestDocument } from '../schemas/allocation-request.schema';
import { Allocation, AllocationDocument } from '../schemas/allocation.schema';
import { WebhookDelivery, WebhookDeliveryDocument } from '../schemas/webhook-delivery.schema';

@Injectable()
export class AllocationService {
  constructor(
    @InjectModel(Allocation.name) private readonly allocationModel: Model<AllocationDocument>,
    @InjectModel(AllocationRequest.name) private readonly requestModel: Model<AllocationRequestDocument>,
    @InjectModel(AllocationHistory.name) private readonly historyModel: Model<AllocationHistoryDocument>,
    @InjectModel(WebhookDelivery.name) private readonly deliveryModel: Model<WebhookDeliveryDocument>,
    private readonly configService: ConfigService,
    @Optional() private readonly eventBus?: EventBusService,
  ) {}

  async create(dto: CreateAllocationDto, actorId?: string): Promise<Allocation> {
    const idempotencyKey = dto.idempotencyKey ?? `${dto.dispatchId}:${dto.resourceId}:${dto.quantity}`;
    const existing = await this.allocationModel.findOne({ idempotencyKey }).lean();
    if (existing) {
      return existing;
    }

    const allocationId = `ALC-${randomUUID().slice(0, 8).toUpperCase()}`;
    await this.requestModel.create({
      requestId: `REQ-${randomUUID().slice(0, 8).toUpperCase()}`,
      dispatchId: dto.dispatchId,
      resourceId: dto.resourceId,
      quantity: dto.quantity,
    });

    const created = await this.allocationModel.create({
      allocationId,
      idempotencyKey,
      dispatchId: dto.dispatchId,
      resourceId: dto.resourceId,
      quantity: dto.quantity,
      status: AllocationStatus.RESERVED,
    });

    await this.historyModel.create({ allocationId, action: 'RESERVED', actorId });
    await this.eventBus?.publish(EventType.ALLOCATION_REQUESTED, {
      allocationId,
      dispatchId: dto.dispatchId,
      resourceId: dto.resourceId,
      quantity: dto.quantity,
    });
    return created;
  }

  async findAll(): Promise<Allocation[]> {
    return this.allocationModel.find().sort({ createdAt: -1 }).limit(100).lean();
  }

  async findOne(allocationId: string): Promise<Allocation> {
    const item = await this.allocationModel.findOne({ allocationId }).lean();
    if (!item) {
      throw new NotFoundException({ code: 'ALLOCATION_NOT_FOUND', message: `Allocation '${allocationId}' not found.` });
    }
    return item;
  }

  async transition(
    allocationId: string,
    nextStatus: AllocationStatus,
    expectedCurrent: AllocationStatus[],
    actorId?: string,
  ): Promise<Allocation> {
    const updated = await this.allocationModel.findOneAndUpdate(
      { allocationId, status: { $in: expectedCurrent } },
      { $set: { status: nextStatus, ...(nextStatus === AllocationStatus.APPROVED ? { approvedBy: actorId } : {}) } },
      { new: true },
    ).lean();

    if (!updated) {
      const exists = await this.allocationModel.findOne({ allocationId }).lean();
      if (!exists) {
        throw new NotFoundException({ code: 'ALLOCATION_NOT_FOUND', message: `Allocation '${allocationId}' not found.` });
      }
      throw new ConflictException({
        code: 'INVALID_ALLOCATION_TRANSITION',
        message: `Cannot transition allocation from '${exists.status}' to '${nextStatus}'.`,
      });
    }

    await this.historyModel.create({ allocationId, action: nextStatus, actorId });

    const eventMap: Partial<Record<AllocationStatus, string>> = {
      [AllocationStatus.APPROVED]: EventType.ALLOCATION_APPROVED,
      [AllocationStatus.DEPLOYED]: EventType.ALLOCATION_DEPLOYED,
      [AllocationStatus.RETURNED]: EventType.ALLOCATION_RETURNED,
    };
    const eventType = eventMap[nextStatus];
    if (eventType) {
      await this.eventBus?.publish(eventType, {
        allocationId,
        dispatchId: updated.dispatchId,
        resourceId: updated.resourceId,
        status: nextStatus,
      });
    }

    if (nextStatus === AllocationStatus.APPROVED) {
      const dispatchBaseUrl = this.configService.get<string>('DISPATCH_SERVICE_URL');
      if (dispatchBaseUrl) {
        await this.dispatchWebhook({
          eventType: EventType.ALLOCATION_APPROVED,
          targetUrl: `${dispatchBaseUrl.replace(/\/$/, '')}/dispatch/webhooks/allocation`,
          payload: {
            allocationId,
            dispatchId: updated.dispatchId,
            resourceId: updated.resourceId,
            status: nextStatus,
          },
        });
      }
    }

    return updated;
  }

  signWebhookPayload(payload: Record<string, unknown>, timestamp: string): string {
    const secret = this.configService.get<string>('WEBHOOK_SECRET', 'dev-webhook-secret-change-me-32chars');
    const body = `${timestamp}.${JSON.stringify(payload)}`;
    return createHmac('sha256', secret).update(body).digest('hex');
  }

  verifyWebhookSignature(payload: Record<string, unknown>, timestamp: string, signature: string, maxAgeSeconds = 300): boolean {
    const tsMs = Number(timestamp);
    if (!Number.isFinite(tsMs) || Math.abs(Date.now() - tsMs) > maxAgeSeconds * 1000) {
      return false;
    }
    const expected = this.signWebhookPayload(payload, timestamp);
    const sigBuf = Buffer.from(signature);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length) return false;
    return timingSafeEqual(sigBuf, expBuf);
  }

  async dispatchWebhook(dto: DispatchWebhookDto): Promise<WebhookDelivery> {
    const timestamp = String(Date.now());
    const signature = this.signWebhookPayload(dto.payload, timestamp);
    let statusCode = 0;

    try {
      const resp = await fetch(dto.targetUrl, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-nexus-signature': signature,
          'x-nexus-timestamp': timestamp,
          'x-nexus-event': dto.eventType,
        },
        body: JSON.stringify(dto.payload),
        signal: AbortSignal.timeout(3000),
      });
      statusCode = resp.status;
    } catch {
      statusCode = 503;
    }

    const redactedPayload = { ...dto.payload };
    delete redactedPayload.secret;
    delete redactedPayload.token;

    return this.deliveryModel.create({
      deliveryId: `WHK-${randomUUID().slice(0, 8).toUpperCase()}`,
      eventType: dto.eventType,
      targetUrl: dto.targetUrl,
      statusCode,
      attemptCount: 1,
      redactedPayload,
      deliveredAt: new Date(),
    });
  }

  async getWebhookDeliveries(): Promise<WebhookDelivery[]> {
    return this.deliveryModel.find().sort({ deliveredAt: -1 }).limit(50).lean();
  }

  async getStatistics() {
    const [total, approved, deployed, returned] = await Promise.all([
      this.allocationModel.countDocuments(),
      this.allocationModel.countDocuments({ status: AllocationStatus.APPROVED }),
      this.allocationModel.countDocuments({ status: AllocationStatus.DEPLOYED }),
      this.allocationModel.countDocuments({ status: AllocationStatus.RETURNED }),
    ]);
    return { total, approved, deployed, returned };
  }
}
