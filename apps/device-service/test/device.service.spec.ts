import { DeviceStatus, DeviceType } from '@nexus/shared-types';
import { DeviceService } from '../src/domain/services/device.service';

describe('DeviceService', () => {
  it('registers a device and transitions to WARNING on low battery heartbeat', async () => {
    const deviceDoc = {
      deviceId: 'DEV-1',
      name: 'Smoke Sensor',
      type: DeviceType.SMOKE,
      status: DeviceStatus.ONLINE,
      batteryLevel: 100,
      save: jest.fn().mockImplementation(function (this: unknown) { return Promise.resolve(this); }),
    };

    const deviceModel = {
      create: jest.fn().mockResolvedValue(deviceDoc),
      findOne: jest.fn().mockResolvedValue(deviceDoc),
    };
    const configModel = { create: jest.fn() };
    const healthModel = { create: jest.fn() };
    const maintenanceModel = { create: jest.fn() };

    const service = new DeviceService(
      deviceModel as never,
      configModel as never,
      healthModel as never,
      maintenanceModel as never,
    );

    const registered = await service.register({
      name: 'Smoke Sensor',
      type: DeviceType.SMOKE,
      batteryLevel: 100,
    });
    expect(registered.status).toBe(DeviceStatus.ONLINE);
    expect(configModel.create).toHaveBeenCalled();

    const updated = await service.recordHeartbeat('DEV-1', { batteryLevel: 10 });
    expect(updated.status).toBe(DeviceStatus.WARNING);
    expect(healthModel.create).toHaveBeenCalled();
  });
});
