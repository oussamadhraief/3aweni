import { Logger, UseGuards } from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

interface JwtPayload {
  sub: string;
  email: string;
  role: 'user' | 'admin';
}

@WebSocketGateway({
  namespace: '/realtime',
  cors: { origin: true, credentials: true },
})
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server!: Server;
  private readonly logger = new Logger(RealtimeGateway.name);

  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  handleConnection(socket: Socket): void {
    const token =
      (socket.handshake.auth?.token as string | undefined) ??
      this.parseCookie(socket.handshake.headers.cookie ?? '', 'access_token');
    if (!token) {
      socket.disconnect();
      return;
    }
    try {
      const payload = this.jwt.verify<JwtPayload>(token, {
        secret: this.config.get<string>('JWT_ACCESS_SECRET'),
      });
      socket.data.userId = payload.sub;
      socket.join(`user:${payload.sub}`);
      this.logger.log(`socket ${socket.id} connected as user ${payload.sub}`);
    } catch {
      socket.disconnect();
    }
  }

  handleDisconnect(socket: Socket): void {
    this.logger.log(`socket ${socket.id} disconnected`);
  }

  @SubscribeMessage('fundraiser:subscribe')
  subscribeFundraiser(
    @ConnectedSocket() socket: Socket,
    @MessageBody() data: { fundraiserId: string },
  ) {
    if (data?.fundraiserId) socket.join(`fundraiser:${data.fundraiserId}`);
  }

  @SubscribeMessage('fundraiser:unsubscribe')
  unsubscribeFundraiser(
    @ConnectedSocket() socket: Socket,
    @MessageBody() data: { fundraiserId: string },
  ) {
    if (data?.fundraiserId) socket.leave(`fundraiser:${data.fundraiserId}`);
  }

  emitDonation(fundraiserId: string, payload: { amount: number; message: string }): void {
    this.server.to(`fundraiser:${fundraiserId}`).emit('donation:new', payload);
  }

  emitMessage(
    recipientUserId: string,
    payload: { id: string; name: string; email: string; message: string },
  ): void {
    this.server.to(`user:${recipientUserId}`).emit('message:new', payload);
  }

  private parseCookie(cookieHeader: string, key: string): string | undefined {
    return cookieHeader
      .split(';')
      .map((p) => p.trim())
      .find((p) => p.startsWith(`${key}=`))
      ?.slice(key.length + 1);
  }
}
