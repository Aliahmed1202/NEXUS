import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { ApiSuccessResponse } from '@nexus/shared-types';
import { Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { RequestWithCorrelation } from '../middleware/correlation-id.middleware';

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, ApiSuccessResponse<T>> {
  private readonly logger = new Logger(ResponseInterceptor.name);

  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiSuccessResponse<T>> {
    const http = context.switchToHttp();
    const req = http.getRequest<RequestWithCorrelation>();
    const correlationId = req.correlationId ?? 'unknown';
    const start = Date.now();

    // Skip wrapping Prometheus /metrics plain text
    if (req.path === '/metrics') {
      return next.handle() as unknown as Observable<ApiSuccessResponse<T>>;
    }

    return next.handle().pipe(
      tap(() => {
        const durationMs = Date.now() - start;
        this.logger.log(
          `${req.method} ${req.originalUrl} [${correlationId}] - ${durationMs}ms`,
        );
      }),
      map((data) => ({
        success: true as const,
        data,
        meta: {
          correlationId,
          timestamp: new Date().toISOString(),
        },
      })),
    );
  }
}
