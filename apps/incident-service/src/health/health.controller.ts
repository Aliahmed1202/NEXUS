import { Controller, Get, Header } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Connection } from 'mongoose';
import { Public } from '../common/decorators/auth.decorators';

@ApiTags('Health')
@Controller()
export class HealthController {
  constructor(@InjectConnection() private readonly connection: Connection) {}

  @Public()
  @Get('health')
  @ApiOperation({ summary: 'Service health status' })
  getHealth() {
    const dbReady = this.connection.readyState === 1;
    return {
      service: 'incident-service',
      version: process.env.SERVICE_VERSION ?? '1.0.0',
      status: dbReady ? 'UP' : 'DEGRADED',
      database: dbReady ? 'connected' : 'disconnected',
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    };
  }

  @Public()
  @Get('health/live')
  getLive() {
    return { status: 'ALIVE', timestamp: new Date().toISOString() };
  }

  @Public()
  @Get('health/ready')
  getReady() {
    const ready = this.connection.readyState === 1;
    return { status: ready ? 'READY' : 'NOT_READY', database: ready ? 'connected' : 'disconnected' };
  }

  @Public()
  @Get('metrics')
  @Header('Content-Type', 'text/plain; version=0.0.4')
  getMetrics(): string {
    return `nexus_incident_uptime_seconds ${process.uptime().toFixed(2)}`;
  }
}
