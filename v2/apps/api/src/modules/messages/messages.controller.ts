import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { z } from 'zod';
import {
  sendContactMessageSchema,
  type SendContactMessageInput,
} from '@3aweni/shared';
import { ZodValidationPipe } from '@/common/pipes/zod-validation.pipe';
import { Public } from '@/common/decorators/public.decorator';
import { JwtAuthGuard } from '@/modules/auth/guards/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '@/modules/auth/guards/optional-jwt.guard';
import { CurrentUser, JwtUser } from '@/common/decorators/current-user.decorator';
import { MessagesService } from './messages.service';
import { RealtimeGateway } from '@/modules/realtime/realtime.gateway';

const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(12),
});

@ApiTags('messages')
@Controller()
export class MessagesController {
  constructor(
    private readonly messages: MessagesService,
    private readonly realtime: RealtimeGateway,
  ) {}

  @Public()
  @UseGuards(OptionalJwtAuthGuard)
  @Post('messages')
  async send(
    @Req() req: Request & { user?: JwtUser },
    @Body(new ZodValidationPipe(sendContactMessageSchema)) body: SendContactMessageInput,
  ) {
    const senderId = req.user?.sub ?? null;
    const doc = await this.messages.create(body, senderId);
    this.realtime.emitMessage(String(doc.recipientId), {
      id: doc.id,
      name: doc.name,
      email: doc.email,
      message: doc.message,
    });
    return { success: true, id: doc.id };
  }

  @UseGuards(JwtAuthGuard)
  @Get('me/messages')
  listReceived(
    @CurrentUser() user: JwtUser,
    @Query(new ZodValidationPipe(paginationSchema)) q: { page: number; pageSize: number },
  ) {
    return this.messages.listReceived(user.sub, q.page, q.pageSize);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me/messages/unread-count')
  async unread(@CurrentUser() user: JwtUser) {
    const number = await this.messages.unreadCount(user.sub);
    return { number };
  }

  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Patch('me/messages/:id/seen')
  async markSeen(@CurrentUser() user: JwtUser, @Param('id') id: string) {
    await this.messages.markSeen(user.sub, id);
  }
}
