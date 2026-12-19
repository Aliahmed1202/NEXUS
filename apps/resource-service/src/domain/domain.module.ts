import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { EventBusService } from '../events/event-bus.service';
import { ResourceController } from './controllers/resource.controller';
import { InventoryTransaction, InventoryTransactionSchema } from './schemas/inventory-transaction.schema';
import { ResourceCategory, ResourceCategorySchema } from './schemas/resource-category.schema';
import { ResourceMaintenance, ResourceMaintenanceSchema } from './schemas/resource-maintenance.schema';
import { Resource, ResourceSchema } from './schemas/resource.schema';
import { ResourceService } from './services/resource.service';

@Module({
  imports: [
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({ secret: config.getOrThrow<string>('JWT_SECRET') }),
    }),
    MongooseModule.forFeature([
      { name: Resource.name, schema: ResourceSchema },
      { name: ResourceCategory.name, schema: ResourceCategorySchema },
      { name: InventoryTransaction.name, schema: InventoryTransactionSchema },
      { name: ResourceMaintenance.name, schema: ResourceMaintenanceSchema },
    ]),
  ],
  controllers: [ResourceController],
  providers: [ResourceService, EventBusService, JwtAuthGuard, RolesGuard],
  exports: [ResourceService],
})
export class DomainModule {}
