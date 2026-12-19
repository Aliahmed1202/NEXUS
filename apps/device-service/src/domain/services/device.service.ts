import { Injectable, NotFoundException, Optional } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { EventType } from '@nexus/event-contracts';
import { DeviceStatus } from '@nexus/shared-types';
import { randomUUID } from 'crypto';
import { Model } from 'mongoose';
import { EventBusService } from '../../events/event-bus.service';
import { HeartbeatDto, RegisterDeviceDto, UpdateDeviceDto } from '../dto/device.dto';
import { DeviceConfig, DeviceConfigDocument } from '../schemas/device-config.schema';
import { DeviceHealth, DeviceHealthDocument } from '../schemas/device-health.schema';
import { Device, DeviceDocument } from '../schemas/device.schema';
import { MaintenanceLog, MaintenanceLogDocument } from '../schemas/maintenance-log.schema';

@Injectable()
export class DeviceService {
  constructor(
    @InjectModel(Device.name) private readonly deviceModel: Model<DeviceDocument>,
    @InjectModel(DeviceConfig.name) private readonly configModel: Model<DeviceConfigDocument>,
    @InjectModel(DeviceHealth.name) private readonly healthModel: Model<DeviceHealthDocument>,
    @InjectModel(MaintenanceLog.name) private readonly maintenanceModel: Model<MaintenanceLogDocument>,
    @Optional() private readonly eventBus?: EventBusService,
  ) {}

  async register(dto: RegisterDeviceDto): Promise<Device> {
    const deviceId = `DEV-${randomUUID().slice(0, 8).toUpperCase()}`;
    const created = await this.deviceModel.create({
      deviceId,
      name: dto.name.trim(),
      type: dto.type,
      status: DeviceStatus.ONLINE,
      locationId: dto.locationId,
      batteryLevel: dto.batteryLevel,
      lastHeartbeatAt: new Date(),
      isSimulated: true,
    });

    await this.configModel.create({ deviceId, samplingIntervalMs: 5000, thresholds: {} });
    await this.eventBus?.publish(EventType.DEVICE_REGISTERED, { deviceId, type: dto.type, locationId: dto.locationId });
    return created;
  }

  async findAll(): Promise<Device[]> {
    return this.deviceModel.find().sort({ createdAt: -1 }).limit(200).lean();
  }

  async findOne(deviceId: string): Promise<Device> {
    const device = await this.deviceModel.findOne({ deviceId }).lean();
    if (!device) {
      throw new NotFoundException({ code: 'DEVICE_NOT_FOUND', message: `Device '${deviceId}' not found.` });
    }
    return device;
  }

  async update(deviceId: string, dto: UpdateDeviceDto): Promise<Device> {
    const updated = await this.deviceModel.findOneAndUpdate({ deviceId }, { $set: dto }, { new: true }).lean();
    if (!updated) {
      throw new NotFoundException({ code: 'DEVICE_NOT_FOUND', message: `Device '${deviceId}' not found.` });
    }
    return updated;
  }

  async updateStatus(deviceId: string, status: DeviceStatus): Promise<Device> {
    const updated = await this.deviceModel.findOneAndUpdate({ deviceId }, { $set: { status } }, { new: true }).lean();
    if (!updated) {
      throw new NotFoundException({ code: 'DEVICE_NOT_FOUND', message: `Device '${deviceId}' not found.` });
    }
    if (status === DeviceStatus.MAINTENANCE) {
      await this.maintenanceModel.create({ deviceId, description: 'Entered maintenance mode' });
    }
    await this.eventBus?.publish(EventType.DEVICE_STATUS_CHANGED, { deviceId, status });
    return updated;
  }

  async recordHeartbeat(deviceId: string, dto: HeartbeatDto): Promise<Device> {
    const device = await this.deviceModel.findOne({ deviceId });
    if (!device) {
      throw new NotFoundException({ code: 'DEVICE_NOT_FOUND', message: `Device '${deviceId}' not found.` });
    }

    const batteryLevel = dto.batteryLevel ?? device.batteryLevel;
    const status = batteryLevel < 15 ? DeviceStatus.WARNING : DeviceStatus.ONLINE;
    device.batteryLevel = batteryLevel;
    device.status = status;
    device.lastHeartbeatAt = new Date();
    const saved = await device.save();

    await this.healthModel.create({ deviceId, status, batteryLevel, recordedAt: new Date() });
    return saved;
  }

  async getHealthHistory(deviceId: string): Promise<DeviceHealth[]> {
    await this.findOne(deviceId);
    return this.healthModel.find({ deviceId }).sort({ recordedAt: -1 }).limit(50).lean();
  }

  async getStatistics() {
    const [total, online, warning, offline] = await Promise.all([
      this.deviceModel.countDocuments(),
      this.deviceModel.countDocuments({ status: DeviceStatus.ONLINE }),
      this.deviceModel.countDocuments({ status: DeviceStatus.WARNING }),
      this.deviceModel.countDocuments({ status: DeviceStatus.OFFLINE }),
    ]);
    return { total, online, warning, offline };
  }
}
