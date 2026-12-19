import { ConfigService } from '@nestjs/config';
import { HealthController } from '../src/health/health.controller';
import { ProxyService } from '../src/proxy/proxy.service';

describe('HealthController', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('aggregates health across all 13 backend services plus gateway', async () => {
    const configService = {
      get: jest.fn((_key: string, fallback: unknown) => fallback),
    } as unknown as ConfigService;
    const proxyService = new ProxyService(configService);
    const controller = new HealthController(proxyService);

    jest.spyOn(global, 'fetch').mockImplementation(async (url) => {
      const urlStr = String(url);
      if (urlStr.includes(':4001')) {
        return new Response(JSON.stringify({ status: 'UP' }), { status: 200 }) as unknown as globalThis.Response;
      }
      throw new Error('ECONNREFUSED');
    });

    const result = await controller.getSystemHealth();

    expect(result.gateway.service).toBe('api-gateway');
    expect(result.gateway.status).toBe('UP');
    expect(result.services).toHaveLength(13);
    expect(result.summary.total).toBe(14);
    expect(result.summary.up).toBe(2); // api-gateway + auth-service
    expect(result.summary.down).toBe(12);
  });
});
