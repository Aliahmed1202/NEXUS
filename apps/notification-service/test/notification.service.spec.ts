import { NotificationPriority } from '@nexus/shared-types';
import { NotificationService } from '../src/domain/services/notification.service';

describe('NotificationService', () => {
  it('deduplicates notifications with matching deduplicationKey within 5-minute window', async () => {
    const existing = { notificationId: 'NTF-1', recipientId: 'u-1', title: 'Alert', deduplicationKey: 'inc-1' };
    const notificationModel = {
      findOne: jest.fn()
        .mockReturnValueOnce({ lean: jest.fn().mockResolvedValue(null) })
        .mockReturnValueOnce({ lean: jest.fn().mockResolvedValue(existing) }),
      create: jest.fn(async (d) => d),
    };
    const deliveryModel = { create: jest.fn() };

    const service = new NotificationService(
      notificationModel as never,
      {} as never,
      deliveryModel as never,
      {} as never,
    );

    const first = await service.create({
      recipientId: 'u-1',
      title: 'Alert',
      message: 'Fire detected',
      category: 'INCIDENT',
      priority: NotificationPriority.HIGH,
      deduplicationKey: 'inc-1',
    });
    expect(first.deduplicated).toBe(false);

    const second = await service.create({
      recipientId: 'u-1',
      title: 'Alert',
      message: 'Fire detected',
      category: 'INCIDENT',
      priority: NotificationPriority.HIGH,
      deduplicationKey: 'inc-1',
    });
    expect(second.deduplicated).toBe(true);
  });
});
