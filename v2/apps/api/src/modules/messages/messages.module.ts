import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ContactMessage, ContactMessageSchema } from './message.schema';
import { MessagesService } from './messages.service';
import { MessagesController } from './messages.controller';
import { RealtimeModule } from '@/modules/realtime/realtime.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: ContactMessage.name, schema: ContactMessageSchema }]),
    RealtimeModule,
  ],
  providers: [MessagesService],
  controllers: [MessagesController],
  exports: [MessagesService, MongooseModule],
})
export class MessagesModule {}
