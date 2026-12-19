import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import { ApiSuccessResponse } from '@nexus/shared-types';
import { Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { CorrelatedRequest } from '../middleware/correlation-id.middleware';

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, ApiSuccessResponse<T>> {
  private readonly logger = new Logger(ResponseInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler<T>): Observable<ApiSuccessResponse<T>> {
    const req = context.switchToHttp().getRequest<CorrelatedRequest>();
    const correlationId = req.correlationId ?? 'unknown';
    const start = Date.now();
    if (req.path === '/metrics' || req.path.includes('/stream')) {
      return next.handle() as unknown as Observable<ApiSuccessResponse<T>>;
    }
    return next.handle().pipe(
      tap(() => this.logger.log(`${req.method} ${req.originalUrl} [${correlationId}] - ${Date.now() - start}ms`)),
      map((data) => ({
        success: true as const,
        data,
        meta: { correlationId, timestamp: new Date().toISOString() },
      })),
    );
  }
}
