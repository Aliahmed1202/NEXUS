import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { ApiErrorResponse } from '@nexus/shared-types';
import { Response } from 'express';
import { GatewayRequest } from '../middleware/correlation-id.middleware';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<GatewayRequest>();
    const correlationId = req?.correlationId ?? 'unknown';

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let code = 'INTERNAL_SERVER_ERROR';
    let message = 'Gateway encountered an unexpected error.';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body = exception.getResponse();
      if (typeof body === 'string') {
        message = body;
        code = HttpStatus[status] ?? 'HTTP_ERROR';
      } else if (typeof body === 'object' && body !== null) {
        const record = body as Record<string, unknown>;
        message = (record.message as string) ?? exception.message;
        code = (record.code as string) ?? HttpStatus[status] ?? 'HTTP_ERROR';
      }
    } else if (exception instanceof Error) {
      this.logger.error(
        `Unhandled gateway error [${correlationId}]: ${exception.message}`,
        process.env.NODE_ENV === 'production' ? undefined : exception.stack,
      );
    }

    const payload: ApiErrorResponse = {
      success: false,
      error: { code, message },
      correlationId,
    };

    res.status(status).json(payload);
  }
}
