import { Module } from '@nestjs/common';
import { StatsService } from './stats.service';
import { StatsController } from './stats.controller';
import { FundraisersModule } from '@/modules/fundraisers/fundraisers.module';
import { DonationsModule } from '@/modules/donations/donations.module';
import { MessagesModule } from '@/modules/messages/messages.module';

@Module({
  imports: [FundraisersModule, DonationsModule, MessagesModule],
  providers: [StatsService],
  controllers: [StatsController],
})
export class StatsModule {}
