import amqp, { Channel, ChannelModel, ConsumeMessage } from 'amqplib';
import { DomainEventEnvelope } from './envelope';
import { NEXUS_DLX, NEXUS_EXCHANGE } from './events';
import { IdempotencyStore } from './idempotency';

export interface EventBusLogger {
  log: (msg: string) => void;
  warn: (msg: string) => void;
  error: (msg: string) => void;
}

export class NexusEventBus {
  private connection: ChannelModel | null = null;
  private channel: Channel | null = null;
  private readonly idempotency = new IdempotencyStore(10000);

  constructor(
    private readonly serviceName: string,
    private readonly logger: EventBusLogger = console,
  ) {}

  async connect(url: string): Promise<boolean> {
    try {
      const conn = await amqp.connect(url);
      this.connection = conn;
      conn.on('error', (err) => {
        this.logger.warn(`[${this.serviceName}] RabbitMQ connection error: ${err.message}`);
      });
      conn.on('close', () => {
        this.channel = null;
        this.connection = null;
      });

      const ch = await conn.createChannel();
      await ch.assertExchange(NEXUS_EXCHANGE, 'topic', { durable: true });
      await ch.assertExchange(NEXUS_DLX, 'topic', { durable: true });
      this.channel = ch;
      this.logger.log(`[${this.serviceName}] Connected to RabbitMQ (${NEXUS_EXCHANGE})`);
      return true;
    } catch (error) {
      this.logger.warn(
        `[${this.serviceName}] RabbitMQ unavailable (${(error as Error).message}); running in degraded mode`,
      );
      return false;
    }
  }

  isConnected(): boolean {
    return this.channel !== null;
  }

  async publish<TPayload>(envelope: DomainEventEnvelope<TPayload>): Promise<boolean> {
    if (!this.channel) {
      return false;
    }
    try {
      const buffer = Buffer.from(JSON.stringify(envelope));
      return this.channel.publish(NEXUS_EXCHANGE, envelope.eventType, buffer, {
        persistent: true,
        contentType: 'application/json',
        messageId: envelope.eventId,
        correlationId: envelope.correlationId,
      });
    } catch (error) {
      this.logger.error(`[${this.serviceName}] Failed to publish ${envelope.eventType}: ${(error as Error).message}`);
      return false;
    }
  }

  async subscribe(
    queueName: string,
    routingKeys: string[],
    handler: (envelope: DomainEventEnvelope) => Promise<void>,
  ): Promise<boolean> {
    if (!this.channel) {
      return false;
    }

    const ch = this.channel;
    await ch.assertQueue(queueName, {
      durable: true,
      arguments: {
        'x-dead-letter-exchange': NEXUS_DLX,
      },
    });

    for (const key of routingKeys) {
      await ch.bindQueue(queueName, NEXUS_EXCHANGE, key);
    }

    await ch.consume(queueName, (msg: ConsumeMessage | null) => {
      if (!msg) return;
      void (async () => {
        try {
          const envelope = JSON.parse(msg.content.toString('utf8')) as DomainEventEnvelope;
          if (this.idempotency.has(envelope.eventId)) {
            ch.ack(msg);
            return;
          }
          await handler(envelope);
          this.idempotency.mark(envelope.eventId);
          ch.ack(msg);
        } catch (error) {
          this.logger.error(
            `[${this.serviceName}] Error processing message on ${queueName}: ${(error as Error).message}`,
          );
          ch.nack(msg, false, false);
        }
      })();
    });

    return true;
  }

  async close(): Promise<void> {
    try {
      if (this.channel) {
        await this.channel.close();
        this.channel = null;
      }
      if (this.connection) {
        await this.connection.close();
        this.connection = null;
      }
    } catch {
      // Ignore close errors during shutdown
    }
  }
}
