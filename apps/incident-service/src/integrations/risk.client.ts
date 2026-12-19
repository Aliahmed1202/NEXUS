import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CORRELATION_ID_HEADER, IncidentSeverity } from '@nexus/shared-types';

@Injectable()
export class RiskClient {
  private readonly logger = new Logger(RiskClient.name);

  constructor(private readonly configService: ConfigService) {}

  async assessIncident(
    input: { incidentId: string; severity: IncidentSeverity; sensorDeviation?: number; zoneRiskWeight?: number },
    authHeader?: string,
    correlationId?: string,
  ): Promise<Record<string, unknown> | null> {
    const baseUrl = this.configService.get<string>('RISK_SERVICE_URL');
    if (!baseUrl) return null;

    try {
      const headers: Record<string, string> = {
        'content-type': 'application/json',
        ...(correlationId ? { [CORRELATION_ID_HEADER]: correlationId } : {}),
        ...(authHeader ? { authorization: authHeader } : {}),
      };
      const resp = await fetch(`${baseUrl.replace(/\/$/, '')}/risks/assess`, {
        method: 'POST',
        headers,
        body: JSON.stringify(input),
        signal: AbortSignal.timeout(3000),
      });
      if (!resp.ok) {
        this.logger.warn(`Risk assessment request returned HTTP ${resp.status} for ${input.incidentId}`);
        return null;
      }
      return (await resp.json()) as Record<string, unknown>;
    } catch (error) {
      this.logger.warn(`Risk Service unreachable for ${input.incidentId}: ${(error as Error).message}`);
      return null;
    }
  }
}
