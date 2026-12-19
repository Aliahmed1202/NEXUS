import { ConfigService } from '@nestjs/config';
import { AllocationStatus } from '@nexus/shared-types';
import { AllocationService } from '../src/domain/services/allocation.service';

describe('AllocationService', () => {
  it('supports idempotent creation and HMAC-SHA256 webhook signature with replay protection', async () => {
    const existing = { allocationId: 'ALC-1', idempotencyKey: 'key-1', status: AllocationStatus.RESERVED };
    const allocationModel = {
      findOne: jest.fn().mockReturnValue({ lean: jest.fn().mockResolvedValue(existing) }),
      create: jest.fn(),
    };
    const configService = { get: jest.fn((_k: string, f: string) => f) } as unknown as ConfigService;

    const service = new AllocationService(
      allocationModel as never,
      {} as never,
      {} as never,
      {} as never,
      configService,
    );

    const dup = await service.create({
      dispatchId: 'DSP-1',
      resourceId: 'RES-1',
      quantity: 2,
      idempotencyKey: 'key-1',
    });
    expect(dup.allocationId).toBe('ALC-1');
    expect(allocationModel.create).not.toHaveBeenCalled();

    const payload = { allocationId: 'ALC-1', status: 'APPROVED' };
    const nowTs = String(Date.now());
    const sig = service.signWebhookPayload(payload, nowTs);
    expect(service.verifyWebhookSignature(payload, nowTs, sig)).toBe(true);

    const expiredTs = String(Date.now() - 10 * 60 * 1000);
    expect(service.verifyWebhookSignature(payload, expiredTs, sig)).toBe(false);
  });
});
