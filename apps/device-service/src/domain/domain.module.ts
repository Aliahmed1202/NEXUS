import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { EventBusService } from '../events/event-bus.service';
import { DeviceController } from './controllers/device.controller';
import { DeviceConfig, DeviceConfigSchema } from './schemas/device-config.schema';
import { DeviceHealth, DeviceHealthSchema } from './schemas/device-health.schema';
import { Device, DeviceSchema } from './schemas/device.schema';
import { MaintenanceLog, MaintenanceLogSchema } from './schemas/maintenance-log.schema';
import { DeviceService } from './services/device.service';

@Module({
  imports: [
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({ secret: config.getOrThrow<string>('JWT_SECRET') }),
    }),
    MongooseModule.forFeature([
      { name: Device.name, schema: DeviceSchema },
      { name: DeviceConfig.name, schema: DeviceConfigSchema },
      { name: DeviceHealth.name, schema: DeviceHealthSchema },
      { name: MaintenanceLog.name, schema: MaintenanceLogSchema },
    ]),
  ],
  controllers: [DeviceController],
  providers: [DeviceService, EventBusService, JwtAuthGuard, RolesGuard],
  exports: [DeviceService],
})
export class DomainModule {}
