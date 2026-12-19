import { Logger } from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({ namespace: '/telemetry', cors: { origin: '*' } })
export class TelemetryGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(TelemetryGateway.name);

  @WebSocketServer()
  server?: Server;

  handleConnection(client: Socket): void {
    this.logger.log(`WebSocket client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket): void {
    this.logger.log(`WebSocket client disconnected: ${client.id}`);
  }

  @SubscribeMessage('subscribe:device')
  handleSubscribeDevice(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { deviceId: string },
  ) {
    if (payload?.deviceId) {
      void client.join(`device:${payload.deviceId}`);
      return { subscribed: payload.deviceId };
    }
    return { subscribed: null };
  }

  @SubscribeMessage('unsubscribe:device')
  handleUnsubscribeDevice(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { deviceId: string },
  ) {
    if (payload?.deviceId) {
      void client.leave(`device:${payload.deviceId}`);
      return { unsubscribed: payload.deviceId };
    }
    return { unsubscribed: null };
  }

  broadcastReading(reading: { deviceId: string; metric: string; value: number; unit: string }): void {
    if (!this.server) return;
    this.server.to(`device:${reading.deviceId}`).emit('telemetry:reading', reading);
    this.server.emit('telemetry:live', reading);
  }

  broadcastAnomaly(anomaly: { deviceId: string; metric: string; observedValue: number; anomalyScore: number }): void {
    if (!this.server) return;
    this.server.to(`device:${anomaly.deviceId}`).emit('telemetry:anomaly', anomaly);
    this.server.emit('telemetry:anomaly', anomaly);
  }
}
