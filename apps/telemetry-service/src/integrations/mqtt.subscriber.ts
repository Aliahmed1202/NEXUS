import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import mqtt, { MqttClient } from 'mqtt';
import { TelemetryService } from '../domain/services/telemetry.service';

@Injectable()
export class MqttSubscriber implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(MqttSubscriber.name);
  private client: MqttClient | null = null;

  constructor(
    private readonly configService: ConfigService,
    private readonly telemetryService: TelemetryService,
  ) {}

  onModuleInit(): void {
    if (this.configService.get<string>('NODE_ENV') === 'test') {
      return;
    }

    const brokerUrl = this.configService.get<string>('MQTT_BROKER_URL', 'mqtt://localhost:1883');
    try {
      const client = mqtt.connect(brokerUrl, {
        reconnectPeriod: 10000,
        connectTimeout: 3000,
      });
      this.client = client;

      client.on('connect', () => {
        this.logger.log(`Connected to MQTT broker at ${brokerUrl}`);
        client.subscribe('nexus/devices/+/telemetry', (err) => {
          if (err) {
            this.logger.warn(`MQTT subscribe failed: ${err.message}`);
          }
        });
      });

      client.on('error', (err) => {
        this.logger.warn(`MQTT broker unavailable (${err.message}); continuing without MQTT`);
      });

      client.on('message', (topic, message) => {
        void this.handleMqttMessage(topic, message.toString('utf8'));
      });
    } catch (error) {
      this.logger.warn(`Failed to initialize MQTT client: ${(error as Error).message}`);
    }
  }

  async handleMqttMessage(topic: string, rawPayload: string): Promise<void> {
    try {
      const parts = topic.split('/');
      const deviceIdFromTopic = parts[2];
      const parsed = JSON.parse(rawPayload) as {
        deviceId?: string;
        metric?: string;
        value?: number;
        unit?: string;
        scenarioId?: string;
      };
      if (!parsed.metric || typeof parsed.value !== 'number') return;

      await this.telemetryService.ingest({
        deviceId: parsed.deviceId ?? deviceIdFromTopic ?? 'UNKNOWN',
        metric: parsed.metric,
        value: parsed.value,
        unit: parsed.unit ?? 'unit',
        scenarioId: parsed.scenarioId,
      });
    } catch (error) {
      this.logger.warn(`Invalid MQTT telemetry payload on ${topic}: ${(error as Error).message}`);
    }
  }

  onModuleDestroy(): void {
    if (this.client) {
      this.client.end(true);
      this.client = null;
    }
  }
}
