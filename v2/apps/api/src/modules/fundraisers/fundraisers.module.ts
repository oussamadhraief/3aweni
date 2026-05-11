import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Fundraiser, FundraiserSchema } from './fundraiser.schema';
import { FundraisersService } from './fundraisers.service';
import { FundraisersController } from './fundraisers.controller';
import { Donation, DonationSchema } from '@/modules/donations/donation.schema';
import { UsersModule } from '@/modules/users/users.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Fundraiser.name, schema: FundraiserSchema },
      { name: Donation.name, schema: DonationSchema },
    ]),
    UsersModule,
  ],
  controllers: [FundraisersController],
  providers: [FundraisersService],
  exports: [FundraisersService, MongooseModule],
})
export class FundraisersModule {}
