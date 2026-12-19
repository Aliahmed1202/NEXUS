import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createEventEnvelope, DomainEventEnvelope, NexusEventBus } from '@nexus/event-contracts';

@Injectable()
export class EventBusService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(EventBusService.name);
  private readonly bus: NexusEventBus;
  private readonly serviceName: string;

  constructor(private readonly configService: ConfigService) {
    this.serviceName = this.configService.get<string>('SERVICE_NAME', 'nexus-service');
    this.bus = new NexusEventBus(this.serviceName, this.logger);
  }

  async onModuleInit(): Promise<void> {
    if (this.configService.get<string>('NODE_ENV') === 'test') {
      return;
    }
    const url = this.configService.get<string>('RABBITMQ_URL', 'amqp://guest:guest@localhost:5672');
    await this.bus.connect(url);
  }

  async onModuleDestroy(): Promise<void> {
    await this.bus.close();
  }

  async publish<TPayload>(
    eventType: string,
    payload: TPayload,
    correlationId?: string,
  ): Promise<boolean> {
    const envelope = createEventEnvelope(eventType, this.serviceName, payload, correlationId);
    return this.bus.publish(envelope);
  }

  async subscribe(
    queueName: string,
    routingKeys: string[],
    handler: (envelope: DomainEventEnvelope) => Promise<void>,
  ): Promise<boolean> {
    return this.bus.subscribe(queueName, routingKeys, handler);
  }
}
