import { Injectable, NotFoundException, OnModuleInit, Optional } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { DomainEventEnvelope, EventType } from '@nexus/event-contracts';
import { NotificationPriority } from '@nexus/shared-types';
import { randomUUID } from 'crypto';
import { EventEmitter } from 'events';
import { Model } from 'mongoose';
import { EventBusService } from '../../events/event-bus.service';
import { CreateNotificationDto, UpdatePreferencesDto } from '../dto/notification.dto';
import { NotificationDelivery, NotificationDeliveryDocument } from '../schemas/notification-delivery.schema';
import { NotificationPreference, NotificationPreferenceDocument } from '../schemas/notification-preference.schema';
import { NotificationTemplate, NotificationTemplateDocument } from '../schemas/notification-template.schema';
import { Notification, NotificationDocument } from '../schemas/notification.schema';

@Injectable()
export class NotificationService implements OnModuleInit {
  public readonly notificationEmitter = new EventEmitter();

  constructor(
    @InjectModel(Notification.name) private readonly notificationModel: Model<NotificationDocument>,
    @InjectModel(NotificationPreference.name) private readonly preferenceModel: Model<NotificationPreferenceDocument>,
    @InjectModel(NotificationDelivery.name) private readonly deliveryModel: Model<NotificationDeliveryDocument>,
    @InjectModel(NotificationTemplate.name) private readonly templateModel: Model<NotificationTemplateDocument>,
    @Optional() private readonly eventBus?: EventBusService,
  ) {
    this.notificationEmitter.setMaxListeners(200);
  }

  async onModuleInit(): Promise<void> {
    if (this.eventBus) {
      await this.eventBus.subscribe(
        'notification-service.events',
        [
          EventType.INCIDENT_CREATED,
          EventType.DISPATCH_ASSIGNED,
          EventType.ALLOCATION_APPROVED,
          EventType.TELEMETRY_ANOMALY_DETECTED,
        ],
        async (envelope) => {
          await this.handleDomainEvent(envelope);
        },
      );
    }
  }

  async handleDomainEvent(envelope: DomainEventEnvelope): Promise<void> {
    const priority =
      envelope.eventType === EventType.TELEMETRY_ANOMALY_DETECTED ||
      envelope.eventType === EventType.INCIDENT_CREATED
        ? NotificationPriority.HIGH
        : NotificationPriority.NORMAL;

    await this.create({
      recipientId: 'command-center-broadcast',
      title: `Domain Event: ${envelope.eventType}`,
      message: `Event ${envelope.eventId} from ${envelope.source}`,
      category: envelope.eventType.split('.')[0].toUpperCase(),
      priority,
      deduplicationKey: envelope.eventId,
    });
  }

  async create(dto: CreateNotificationDto): Promise<{ notification: Notification; deduplicated: boolean }> {
    if (dto.deduplicationKey) {
      const recentWindow = new Date(Date.now() - 5 * 60 * 1000);
      const existing = await this.notificationModel.findOne({
        recipientId: dto.recipientId,
        deduplicationKey: dto.deduplicationKey,
        createdAt: { $gte: recentWindow },
      }).lean();
      if (existing) {
        return { notification: existing, deduplicated: true };
      }
    }

    const notificationId = `NTF-${randomUUID().slice(0, 8).toUpperCase()}`;
    const created = await this.notificationModel.create({
      notificationId,
      recipientId: dto.recipientId,
      title: dto.title,
      message: dto.message,
      category: dto.category,
      priority: dto.priority,
      deduplicationKey: dto.deduplicationKey,
      read: false,
      acknowledged: false,
    });

    await this.deliveryModel.create({ notificationId, channel: 'IN_APP', status: 'DELIVERED' });
    await this.eventBus?.publish(EventType.NOTIFICATION_CREATED, {
      notificationId,
      recipientId: dto.recipientId,
      priority: dto.priority,
    });
    this.notificationEmitter.emit('notification', {
      type: 'notification.created',
      recipientId: dto.recipientId,
      notification: created,
    });
    return { notification: created, deduplicated: false };
  }

  async findForUser(recipientId: string): Promise<Notification[]> {
    return this.notificationModel.find({ recipientId }).sort({ createdAt: -1 }).limit(100).lean();
  }

  async findUnread(recipientId: string): Promise<Notification[]> {
    return this.notificationModel.find({ recipientId, read: false }).sort({ createdAt: -1 }).lean();
  }

  async markRead(notificationId: string): Promise<Notification> {
    const updated = await this.notificationModel.findOneAndUpdate(
      { notificationId },
      { $set: { read: true } },
      { new: true },
    ).lean();
    if (!updated) {
      throw new NotFoundException({ code: 'NOTIFICATION_NOT_FOUND', message: `Notification '${notificationId}' not found.` });
    }
    await this.eventBus?.publish(EventType.NOTIFICATION_ACKNOWLEDGED, { notificationId });
    this.notificationEmitter.emit('notification', {
      type: 'notification.acknowledged',
      recipientId: updated.recipientId,
      notification: updated,
    });
    return updated;
  }

  async acknowledge(notificationId: string): Promise<Notification> {
    const updated = await this.notificationModel.findOneAndUpdate(
      { notificationId },
      { $set: { read: true, acknowledged: true } },
      { new: true },
    ).lean();
    if (!updated) {
      throw new NotFoundException({ code: 'NOTIFICATION_NOT_FOUND', message: `Notification '${notificationId}' not found.` });
    }
    await this.eventBus?.publish(EventType.NOTIFICATION_ACKNOWLEDGED, { notificationId });
    this.notificationEmitter.emit('notification', {
      type: 'notification.acknowledged',
      recipientId: updated.recipientId,
      notification: updated,
    });
    return updated;
  }

  async readAll(recipientId: string): Promise<{ updatedCount: number }> {
    const res = await this.notificationModel.updateMany({ recipientId, read: false }, { $set: { read: true } });
    return { updatedCount: res.modifiedCount };
  }

  async getPreferences(userId: string): Promise<NotificationPreference> {
    const pref = await this.preferenceModel.findOne({ userId }).lean();
    if (pref) return pref;
    return this.preferenceModel.create({ userId, inAppEnabled: true, simulatedEmailEnabled: false, minimumPriority: 'NORMAL' });
  }

  async updatePreferences(userId: string, dto: UpdatePreferencesDto): Promise<NotificationPreference> {
    return this.preferenceModel.findOneAndUpdate(
      { userId },
      { $set: dto },
      { new: true, upsert: true },
    ).lean() as Promise<NotificationPreference>;
  }

  async getStatistics() {
    const [total, unread, acknowledged] = await Promise.all([
      this.notificationModel.countDocuments(),
      this.notificationModel.countDocuments({ read: false }),
      this.notificationModel.countDocuments({ acknowledged: true }),
    ]);
    return { total, unread, acknowledged };
  }
}
