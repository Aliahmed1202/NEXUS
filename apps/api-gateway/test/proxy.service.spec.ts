import { GatewayTimeoutException, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UserRole } from '@nexus/shared-types';
import { Response } from 'express';
import { ProxyService } from '../src/proxy/proxy.service';

describe('ProxyService', () => {
  let proxyService: ProxyService;
  let configService: { get: jest.Mock };

  beforeEach(() => {
    configService = {
      get: jest.fn((_key: string, fallback: unknown) => fallback),
    };
    proxyService = new ProxyService(configService as unknown as ConfigService);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('resolves registered domains and throws NotFoundException for unknown domains', () => {
    const auth = proxyService.resolveService('auth');
    expect(auth.name).toBe('auth-service');
    expect(auth.port).toBe(4001);

    expect(() => proxyService.resolveService('unknown-domain')).toThrow(NotFoundException);
  });

  it('forwards request headers including correlationId and user context', async () => {
    const fetchMock = jest.spyOn(global, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ success: true, data: { ok: true } }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }) as unknown as globalThis.Response,
    );

    const mockRes = {
      setHeader: jest.fn(),
      status: jest.fn().mockReturnThis(),
      send: jest.fn(),
    } as unknown as Response;

    await proxyService.forward(
      'incidents',
      '/incidents',
      {
        method: 'GET',
        originalUrl: '/api/v1/incidents?page=1',
        headers: { authorization: 'Bearer test-token' },
        correlationId: 'corr-123',
        user: {
          sub: 'user-1',
          email: 'op@nexus.city',
          role: UserRole.COMMAND_CENTER_OPERATOR,
          fullName: 'Operator',
        },
      } as never,
      mockRes,
    );

    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:4101/incidents?page=1',
      expect.objectContaining({
        method: 'GET',
        headers: expect.objectContaining({
          'x-correlation-id': 'corr-123',
          'x-user-id': 'user-1',
          'x-user-role': UserRole.COMMAND_CENTER_OPERATOR,
        }),
      }),
    );
    expect(mockRes.status).toHaveBeenCalledWith(200);
  });

  it('throws ServiceUnavailableException when upstream fetch fails', async () => {
    jest.spyOn(global, 'fetch').mockRejectedValue(new Error('ECONNREFUSED'));
    const mockRes = { setHeader: jest.fn(), status: jest.fn().mockReturnThis(), send: jest.fn() };

    await expect(
      proxyService.forward(
        'auth',
        '/auth/me',
        { method: 'GET', originalUrl: '/api/v1/auth/me', headers: {} } as never,
        mockRes as unknown as Response,
      ),
    ).rejects.toThrow(ServiceUnavailableException);
  });

  it('throws GatewayTimeoutException when upstream times out', async () => {
    const timeoutErr = new Error('Timed out');
    timeoutErr.name = 'TimeoutError';
    jest.spyOn(global, 'fetch').mockRejectedValue(timeoutErr);
    const mockRes = { setHeader: jest.fn(), status: jest.fn().mockReturnThis(), send: jest.fn() };

    await expect(
      proxyService.forward(
        'auth',
        '/auth/me',
        { method: 'GET', originalUrl: '/api/v1/auth/me', headers: {} } as never,
        mockRes as unknown as Response,
      ),
    ).rejects.toThrow(GatewayTimeoutException);
  });
});
