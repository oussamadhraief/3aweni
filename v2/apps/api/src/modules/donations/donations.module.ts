import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Donation, DonationSchema } from './donation.schema';
import { DonationsService } from './donations.service';
import { DonationsController } from './donations.controller';
import { MockPaymentProvider } from './payment/mock.provider';
import { StripePaymentProvider } from './payment/stripe.provider';
import { PaymentService } from './payment/payment.service';
import { FundraisersModule } from '@/modules/fundraisers/fundraisers.module';
import { UsersModule } from '@/modules/users/users.module';
import { RealtimeModule } from '@/modules/realtime/realtime.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Donation.name, schema: DonationSchema }]),
    FundraisersModule,
    UsersModule,
    RealtimeModule,
  ],
  controllers: [DonationsController],
  providers: [DonationsService, MockPaymentProvider, StripePaymentProvider, PaymentService],
  exports: [DonationsService, MongooseModule],
})
export class DonationsModule {}
