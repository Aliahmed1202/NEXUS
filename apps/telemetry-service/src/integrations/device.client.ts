import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CORRELATION_ID_HEADER } from '@nexus/shared-types';

@Injectable()
export class DeviceClient {
  private readonly logger = new Logger(DeviceClient.name);

  constructor(private readonly configService: ConfigService) {}

  async verifyDeviceExists(deviceId: string, correlationId?: string): Promise<boolean> {
    const baseUrl = this.configService.get<string>('DEVICE_SERVICE_URL');
    if (!baseUrl) return true; // Skip check when URL is not configured

    try {
      const resp = await fetch(`${baseUrl.replace(/\/$/, '')}/devices/${deviceId}`, {
        method: 'GET',
        headers: correlationId ? { [CORRELATION_ID_HEADER]: correlationId } : {},
        signal: AbortSignal.timeout(2500),
      });
      return resp.ok;
    } catch (error) {
      this.logger.warn(`Device Service unreachable for ${deviceId}: ${(error as Error).message}`);
      return true;
    }
  }
}
