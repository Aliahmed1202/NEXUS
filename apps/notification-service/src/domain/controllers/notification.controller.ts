import { Body, Controller, Get, MessageEvent, Param, Patch, Post, Query, Sse, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtUserPayload } from '@nexus/shared-types';
import { randomUUID } from 'crypto';
import { filter, fromEvent, interval, map, merge, Observable } from 'rxjs';
import { CurrentUser, Public } from '../../common/decorators/auth.decorators';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CreateNotificationDto, UpdatePreferencesDto } from '../dto/notification.dto';
import { NotificationService } from '../services/notification.service';

@ApiTags('Notifications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('notifications')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Post()
  @ApiOperation({ summary: 'Create a notification with deduplication' })
  create(@Body() dto: CreateNotificationDto) {
    return this.notificationService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List notifications for authenticated user' })
  findAll(@CurrentUser() user: JwtUserPayload) {
    return this.notificationService.findForUser(user.sub);
  }

  @Get('unread')
  @ApiOperation({ summary: 'List unread notifications for authenticated user' })
  findUnread(@CurrentUser() user: JwtUserPayload) {
    return this.notificationService.findUnread(user.sub);
  }

  @Post('read-all')
  @ApiOperation({ summary: 'Mark all notifications as read for authenticated user' })
  readAll(@CurrentUser() user: JwtUserPayload) {
    return this.notificationService.readAll(user.sub);
  }

  @Get('preferences')
  @ApiOperation({ summary: 'Get notification preferences' })
  getPreferences(@CurrentUser() user: JwtUserPayload) {
    return this.notificationService.getPreferences(user.sub);
  }

  @Patch('preferences')
  @ApiOperation({ summary: 'Update notification preferences' })
  updatePreferences(@CurrentUser() user: JwtUserPayload, @Body() dto: UpdatePreferencesDto) {
    return this.notificationService.updatePreferences(user.sub, dto);
  }

  @Get('statistics')
  @ApiOperation({ summary: 'Get notification delivery statistics' })
  getStatistics() {
    return this.notificationService.getStatistics();
  }

  @Public()
  @Sse('stream')
  @ApiOperation({ summary: 'Personalized Notification SSE stream' })
  streamNotifications(@Query('userId') userId?: string): Observable<MessageEvent> {
    const events$ = fromEvent<{ type: string; recipientId: string; notification: unknown }>(
      this.notificationService.notificationEmitter,
      'notification',
    ).pipe(
      filter((evt) => !userId || evt.recipientId === userId || evt.recipientId === 'command-center-broadcast'),
      map((evt): MessageEvent => ({
        id: randomUUID(),
        type: evt.type,
        data: evt,
      })),
    );
    const heartbeat$ = interval(15000).pipe(
      map((): MessageEvent => ({
        id: randomUUID(),
        type: 'heartbeat',
        data: { timestamp: new Date().toISOString() },
      })),
    );
    return merge(events$, heartbeat$);
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Mark a notification as read' })
  markRead(@Param('id') id: string) {
    return this.notificationService.markRead(id);
  }

  @Patch(':id/acknowledge')
  @ApiOperation({ summary: 'Acknowledge a notification' })
  acknowledge(@Param('id') id: string) {
    return this.notificationService.acknowledge(id);
  }
}
