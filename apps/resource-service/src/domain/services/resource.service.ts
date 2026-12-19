import { ConflictException, Injectable, NotFoundException, Optional } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { EventType } from '@nexus/event-contracts';
import { randomUUID } from 'crypto';
import { Model } from 'mongoose';
import { EventBusService } from '../../events/event-bus.service';
import { AdjustStockDto, CreateResourceDto, UpdateResourceDto } from '../dto/resource.dto';
import { InventoryTransaction, InventoryTransactionDocument } from '../schemas/inventory-transaction.schema';
import { ResourceCategory, ResourceCategoryDocument } from '../schemas/resource-category.schema';
import { ResourceMaintenance, ResourceMaintenanceDocument } from '../schemas/resource-maintenance.schema';
import { Resource, ResourceDocument } from '../schemas/resource.schema';

@Injectable()
export class ResourceService {
  constructor(
    @InjectModel(Resource.name) private readonly resourceModel: Model<ResourceDocument>,
    @InjectModel(ResourceCategory.name) private readonly categoryModel: Model<ResourceCategoryDocument>,
    @InjectModel(InventoryTransaction.name) private readonly txModel: Model<InventoryTransactionDocument>,
    @InjectModel(ResourceMaintenance.name) private readonly maintenanceModel: Model<ResourceMaintenanceDocument>,
    @Optional() private readonly eventBus?: EventBusService,
  ) {}

  async create(dto: CreateResourceDto): Promise<Resource> {
    const resourceId = `RES-${randomUUID().slice(0, 8).toUpperCase()}`;
    return this.resourceModel.create({
      resourceId,
      name: dto.name.trim(),
      category: dto.category.trim(),
      storageLocation: dto.storageLocation,
      availableQuantity: dto.availableQuantity,
      lowStockThreshold: dto.lowStockThreshold,
    });
  }

  async findAll(): Promise<Resource[]> {
    return this.resourceModel.find().sort({ createdAt: -1 }).lean();
  }

  async findAvailable(): Promise<Resource[]> {
    return this.resourceModel.find({ availableQuantity: { $gt: 0 } }).lean();
  }

  async findLowStock(): Promise<Resource[]> {
    return this.resourceModel.find({ $expr: { $lte: ['$availableQuantity', '$lowStockThreshold'] } }).lean();
  }

  async findOne(resourceId: string): Promise<Resource> {
    const item = await this.resourceModel.findOne({ resourceId }).lean();
    if (!item) {
      throw new NotFoundException({ code: 'RESOURCE_NOT_FOUND', message: `Resource '${resourceId}' not found.` });
    }
    return item;
  }

  async update(resourceId: string, dto: UpdateResourceDto): Promise<Resource> {
    const updated = await this.resourceModel.findOneAndUpdate({ resourceId }, { $set: dto }, { new: true }).lean();
    if (!updated) {
      throw new NotFoundException({ code: 'RESOURCE_NOT_FOUND', message: `Resource '${resourceId}' not found.` });
    }
    return updated;
  }

  async adjustStock(resourceId: string, dto: AdjustStockDto, actorId?: string): Promise<Resource> {
    const filter: Record<string, unknown> = { resourceId };
    if (dto.delta < 0) {
      filter.availableQuantity = { $gte: Math.abs(dto.delta) };
    }

    const updated = await this.resourceModel.findOneAndUpdate(
      filter,
      { $inc: { availableQuantity: dto.delta } },
      { new: true },
    ).lean();

    if (!updated) {
      const exists = await this.resourceModel.findOne({ resourceId }).lean();
      if (!exists) {
        throw new NotFoundException({ code: 'RESOURCE_NOT_FOUND', message: `Resource '${resourceId}' not found.` });
      }
      throw new ConflictException({
        code: 'INSUFFICIENT_STOCK',
        message: 'Insufficient available resource quantity for requested adjustment.',
      });
    }

    await this.txModel.create({
      resourceId,
      delta: dto.delta,
      reason: dto.reason,
      actorId,
      timestamp: new Date(),
    });

    await this.eventBus?.publish(EventType.RESOURCE_STOCK_CHANGED, {
      resourceId,
      delta: dto.delta,
      availableQuantity: updated.availableQuantity,
    });
    if (updated.availableQuantity <= updated.lowStockThreshold) {
      await this.eventBus?.publish(EventType.RESOURCE_LOW_STOCK, {
        resourceId,
        availableQuantity: updated.availableQuantity,
        lowStockThreshold: updated.lowStockThreshold,
      });
    }

    return updated;
  }

  async getStatistics() {
    const [totalItems, lowStockCount] = await Promise.all([
      this.resourceModel.countDocuments(),
      this.resourceModel.countDocuments({ $expr: { $lte: ['$availableQuantity', '$lowStockThreshold'] } }),
    ]);
    return { totalItems, lowStockCount };
  }
}
