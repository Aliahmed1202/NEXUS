import { ConflictException } from '@nestjs/common';
import { ResourceService } from '../src/domain/services/resource.service';

describe('ResourceService', () => {
  it('atomically adjusts stock and throws ConflictException on insufficient stock', async () => {
    const resourceModel = {
      findOneAndUpdate: jest.fn()
        .mockReturnValueOnce({ lean: jest.fn().mockResolvedValue({ resourceId: 'RES-1', availableQuantity: 8 }) })
        .mockReturnValueOnce({ lean: jest.fn().mockResolvedValue(null) }),
      findOne: jest.fn().mockReturnValue({ lean: jest.fn().mockResolvedValue({ resourceId: 'RES-1', availableQuantity: 8 }) }),
    };
    const txModel = { create: jest.fn() };

    const service = new ResourceService(resourceModel as never, {} as never, txModel as never, {} as never);

    const adjusted = await service.adjustStock('RES-1', { delta: -2, reason: 'Allocation' }, 'mgr-1');
    expect(adjusted.availableQuantity).toBe(8);
    expect(txModel.create).toHaveBeenCalled();

    await expect(service.adjustStock('RES-1', { delta: -50, reason: 'Too much' })).rejects.toThrow(ConflictException);
  });
});
