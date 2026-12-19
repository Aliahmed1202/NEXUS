import { All, Controller, Param, Post, Req, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtUserPayload } from '@nexus/shared-types';
import { Response } from 'express';
import { Public } from '../common/decorators/auth.decorators';
import { GatewayRequest } from '../common/middleware/correlation-id.middleware';
import { ProxyService } from './proxy.service';

@ApiTags('API Gateway Proxy')
@Controller('api/v1')
export class ProxyController {
  constructor(private readonly proxyService: ProxyService) {}

  @Public()
  @Post('auth/login')
  @ApiOperation({ summary: 'Public login passthrough to auth-service' })
  async login(
    @Req() req: GatewayRequest,
    @Res() res: Response,
  ): Promise<void> {
    await this.proxyService.forward('auth', '/auth/login', req, res);
  }

  @Public()
  @Post('auth/register')
  @ApiOperation({ summary: 'Public registration passthrough to auth-service' })
  async register(
    @Req() req: GatewayRequest,
    @Res() res: Response,
  ): Promise<void> {
    await this.proxyService.forward('auth', '/auth/register', req, res);
  }

  @Public()
  @Post('auth/refresh')
  @ApiOperation({ summary: 'Public refresh token passthrough to auth-service' })
  async refresh(
    @Req() req: GatewayRequest,
    @Res() res: Response,
  ): Promise<void> {
    await this.proxyService.forward('auth', '/auth/refresh', req, res);
  }

  @All(':domain')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Forward root domain requests to the target microservice' })
  async proxyDomainRoot(
    @Param('domain') domain: string,
    @Req() req: GatewayRequest & { user?: JwtUserPayload },
    @Res() res: Response,
  ): Promise<void> {
    await this.proxyService.forward(domain, `/${domain}`, req, res);
  }

  @All(':domain/*')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Forward nested domain requests to the target microservice' })
  async proxyDomainNested(
    @Param('domain') domain: string,
    @Req() req: GatewayRequest & { user?: JwtUserPayload },
    @Res() res: Response,
  ): Promise<void> {
    const pathWithoutQuery = req.originalUrl.split('?')[0];
    const downstreamPath = pathWithoutQuery.replace(/^\/api\/v1/, '');
    await this.proxyService.forward(domain, downstreamPath, req, res);
  }
}
