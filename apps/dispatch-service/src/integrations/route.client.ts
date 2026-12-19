import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CORRELATION_ID_HEADER } from '@nexus/shared-types';

@Injectable()
export class RouteClient {
  private readonly logger = new Logger(RouteClient.name);

  constructor(private readonly configService: ConfigService) {}

  async calculateRoute(
    origin: [number, number],
    destination: [number, number],
    correlationId?: string,
  ): Promise<Record<string, unknown> | null> {
    const baseUrl = this.configService.get<string>('ROUTE_SERVICE_URL');
    if (!baseUrl) return null;

    try {
      const resp = await fetch(`${baseUrl.replace(/\/$/, '')}/routes/calculate`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          ...(correlationId ? { [CORRELATION_ID_HEADER]: correlationId } : {}),
        },
        body: JSON.stringify({ origin, destination }),
        signal: AbortSignal.timeout(3000),
      });
      if (!resp.ok) return null;
      return (await resp.json()) as Record<string, unknown>;
    } catch (error) {
      this.logger.warn(`Route Service unreachable: ${(error as Error).message}`);
      return null;
    }
  }
}
