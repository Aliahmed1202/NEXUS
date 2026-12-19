import {
  GatewayTimeoutException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CORRELATION_ID_HEADER, JwtUserPayload } from '@nexus/shared-types';
import { Response } from 'express';
import { GatewayRequest } from '../common/middleware/correlation-id.middleware';
import { BACKEND_SERVICES, RegisteredService } from './service-registry';

@Injectable()
export class ProxyService {
  constructor(private readonly configService: ConfigService) {}

  resolveService(domainKey: string): RegisteredService {
    const match = BACKEND_SERVICES.find((s) => s.key === domainKey);
    if (!match) {
      throw new NotFoundException({
        code: 'UNKNOWN_DOMAIN_ROUTE',
        message: `No microservice registered for domain '${domainKey}'.`,
      });
    }
    return match;
  }

  getServiceBaseUrl(service: RegisteredService): string {
    return this.configService.get<string>(service.envVar, service.defaultUrl).replace(/\/$/, '');
  }

  async forward(
    domainKey: string,
    downstreamPath: string,
    req: GatewayRequest & { user?: JwtUserPayload },
    res: Response,
  ): Promise<void> {
    const service = this.resolveService(domainKey);
    const baseUrl = this.getServiceBaseUrl(service);
    const queryIndex = req.originalUrl.indexOf('?');
    const queryString = queryIndex >= 0 ? req.originalUrl.slice(queryIndex) : '';
    const targetUrl = `${baseUrl}${downstreamPath}${queryString}`;

    const timeoutMs = this.configService.get<number>('GATEWAY_TIMEOUT_MS', 10000);
    const headers: Record<string, string> = {
      [CORRELATION_ID_HEADER]: req.correlationId ?? 'unknown',
    };

    if (req.headers.authorization) {
      headers.authorization = req.headers.authorization;
    } else if (typeof req.query?.token === 'string' && req.query.token.trim()) {
      headers.authorization = `Bearer ${req.query.token.trim()}`;
    }
    if (req.headers.cookie) {
      headers.cookie = req.headers.cookie;
    }
    if (req.headers['content-type']) {
      headers['content-type'] = req.headers['content-type'];
    }
    if (req.user) {
      headers['x-user-id'] = req.user.sub;
      headers['x-user-role'] = req.user.role;
    }

    const method = req.method.toUpperCase();
    const hasBody = !['GET', 'HEAD'].includes(method) && req.body !== undefined;
    const isSse =
      downstreamPath.endsWith('/stream') ||
      (req.headers.accept ?? '').includes('text/event-stream');
    const sseController = isSse ? new AbortController() : null;
    if (sseController) {
      req.on('close', () => sseController.abort());
    }

    let upstream: globalThis.Response;
    try {
      upstream = await fetch(targetUrl, {
        method,
        headers,
        body: hasBody ? JSON.stringify(req.body) : undefined,
        signal: sseController ? sseController.signal : AbortSignal.timeout(timeoutMs),
      });
    } catch (error) {
      if ((error as Error).name === 'TimeoutError' || (error as Error).name === 'AbortError') {
        throw new GatewayTimeoutException({
          code: 'UPSTREAM_TIMEOUT',
          message: `Upstream service '${service.name}' timed out after ${timeoutMs}ms.`,
        });
      }
      throw new ServiceUnavailableException({
        code: 'UPSTREAM_UNAVAILABLE',
        message: `Upstream service '${service.name}' is currently unavailable.`,
      });
    }

    const setCookie = upstream.headers.get('set-cookie');
    if (setCookie) {
      res.setHeader('set-cookie', setCookie);
    }

    const contentType = upstream.headers.get('content-type') ?? 'application/json';
    if (contentType.includes('text/event-stream') && upstream.body) {
      res.status(upstream.status);
      res.setHeader('content-type', 'text/event-stream');
      res.setHeader('cache-control', 'no-cache');
      res.setHeader('connection', 'keep-alive');
      res.flushHeaders?.();
      const reader = upstream.body.getReader();
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) {
            res.write(value);
          }
        }
      } catch {
        // Client closed connection or upstream aborted
      } finally {
        reader.releaseLock();
        res.end();
      }
      return;
    }

    res.setHeader('content-type', contentType);
    const rawBody = await upstream.text();

    res.status(upstream.status).send(rawBody);
  }
}
