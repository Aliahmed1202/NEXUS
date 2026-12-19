import { Controller, Get, Header } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ServiceHealthStatus } from '@nexus/api-contracts';
import { SERVICE_PORTS } from '@nexus/shared-types';
import { Public } from '../common/decorators/auth.decorators';
import { ProxyService } from '../proxy/proxy.service';
import { BACKEND_SERVICES } from '../proxy/service-registry';

@ApiTags('Health')
@Controller()
export class HealthController {
  constructor(private readonly proxyService: ProxyService) {}

  @Public()
  @Get('health')
  @ApiOperation({ summary: 'API Gateway health status' })
  getHealth() {
    return {
      service: 'api-gateway',
      version: process.env.SERVICE_VERSION ?? '1.0.0',
      status: 'UP',
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    };
  }

  @Public()
  @Get('health/live')
  @ApiOperation({ summary: 'Liveness probe' })
  getLive() {
    return { status: 'ALIVE', timestamp: new Date().toISOString() };
  }

  @Public()
  @Get('health/ready')
  @ApiOperation({ summary: 'Readiness probe' })
  getReady() {
    return { status: 'READY', timestamp: new Date().toISOString() };
  }

  @Public()
  @Get('metrics')
  @Header('Content-Type', 'text/plain; version=0.0.4')
  @ApiOperation({ summary: 'Prometheus metrics endpoint' })
  getMetrics(): string {
    const mem = process.memoryUsage();
    return [
      '# HELP nexus_gateway_uptime_seconds Process uptime in seconds',
      '# TYPE nexus_gateway_uptime_seconds gauge',
      `nexus_gateway_uptime_seconds ${process.uptime().toFixed(2)}`,
      '# HELP nexus_gateway_memory_rss_bytes Resident set size in bytes',
      '# TYPE nexus_gateway_memory_rss_bytes gauge',
      `nexus_gateway_memory_rss_bytes ${mem.rss}`,
    ].join('\n');
  }

  @Public()
  @Get('api/v1/system/health')
  @ApiOperation({ summary: 'Aggregate health across all 15 NEXUS applications' })
  async getSystemHealth(): Promise<{
    gateway: ServiceHealthStatus;
    services: ServiceHealthStatus[];
    summary: { total: number; up: number; down: number };
  }> {
    const now = new Date().toISOString();
    const gatewayStatus: ServiceHealthStatus = {
      service: 'api-gateway',
      owner: 'Shared',
      port: SERVICE_PORTS.API_GATEWAY,
      status: 'UP',
      uptimeSeconds: Math.floor(process.uptime()),
      responseTimeMs: 0,
      checkedAt: now,
    };

    const probes = await Promise.all(
      BACKEND_SERVICES.map(async (svc): Promise<ServiceHealthStatus> => {
        const baseUrl = this.proxyService.getServiceBaseUrl(svc);
        const start = Date.now();
        try {
          const resp = await fetch(`${baseUrl}/health`, {
            signal: AbortSignal.timeout(2000),
          });
          const elapsed = Date.now() - start;
          return {
            service: svc.name,
            owner: svc.owner,
            port: svc.port,
            database: svc.database,
            status: resp.ok ? 'UP' : 'DEGRADED',
            responseTimeMs: elapsed,
            checkedAt: new Date().toISOString(),
          };
        } catch {
          return {
            service: svc.name,
            owner: svc.owner,
            port: svc.port,
            database: svc.database,
            status: 'DOWN',
            responseTimeMs: Date.now() - start,
            checkedAt: new Date().toISOString(),
          };
        }
      }),
    );

    const up = probes.filter((s) => s.status === 'UP').length + 1;
    const total = probes.length + 1;

    return {
      gateway: gatewayStatus,
      services: probes,
      summary: {
        total,
        up,
        down: total - up,
      },
    };
  }
}
