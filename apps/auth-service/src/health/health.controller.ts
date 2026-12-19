import { Controller, Get, Header } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Connection } from 'mongoose';

@ApiTags('Health')
@Controller()
export class HealthController {
  constructor(@InjectConnection() private readonly connection: Connection) {}

  @Get('health')
  @ApiOperation({ summary: 'Service health status' })
  getHealth() {
    const dbReady = this.connection.readyState === 1;
    return {
      service: 'auth-service',
      version: process.env.SERVICE_VERSION ?? '1.0.0',
      status: dbReady ? 'UP' : 'DEGRADED',
      database: dbReady ? 'connected' : 'disconnected',
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    };
  }

  @Get('health/live')
  @ApiOperation({ summary: 'Liveness probe' })
  getLive() {
    return { status: 'ALIVE', timestamp: new Date().toISOString() };
  }

  @Get('health/ready')
  @ApiOperation({ summary: 'Readiness probe' })
  getReady() {
    const ready = this.connection.readyState === 1;
    return {
      status: ready ? 'READY' : 'NOT_READY',
      database: ready ? 'connected' : 'disconnected',
    };
  }

  @Get('metrics')
  @Header('Content-Type', 'text/plain; version=0.0.4')
  @ApiOperation({ summary: 'Prometheus metrics endpoint' })
  getMetrics(): string {
    const mem = process.memoryUsage();
    return [
      '# HELP nexus_auth_uptime_seconds Process uptime in seconds',
      '# TYPE nexus_auth_uptime_seconds gauge',
      `nexus_auth_uptime_seconds ${process.uptime().toFixed(2)}`,
      '# HELP nexus_auth_memory_rss_bytes Resident set size in bytes',
      '# TYPE nexus_auth_memory_rss_bytes gauge',
      `nexus_auth_memory_rss_bytes ${mem.rss}`,
    ].join('\n');
  }
}
