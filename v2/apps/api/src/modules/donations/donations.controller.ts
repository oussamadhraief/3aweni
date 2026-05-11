import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { z } from 'zod';
import {
  createDonationSchema,
  type CreateDonationInput,
} from '@3aweni/shared';
import { ZodValidationPipe } from '@/common/pipes/zod-validation.pipe';
import { JwtAuthGuard } from '@/modules/auth/guards/jwt-auth.guard';
import { CurrentUser, JwtUser } from '@/common/decorators/current-user.decorator';
import { Public } from '@/common/decorators/public.decorator';
import { DonationsService } from './donations.service';
import { PaymentService } from './payment/payment.service';
import { ConfigService } from '@nestjs/config';
import { FundraisersService } from '@/modules/fundraisers/fundraisers.service';
import { UsersService } from '@/modules/users/users.service';
import { RealtimeGateway } from '@/modules/realtime/realtime.gateway';

const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(10),
});

@ApiTags('donations')
@Controller()
export class DonationsController {
  constructor(
    private readonly donations: DonationsService,
    private readonly payments: PaymentService,
    private readonly fundraisers: FundraisersService,
    private readonly users: UsersService,
    private readonly config: ConfigService,
    private readonly realtime: RealtimeGateway,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post('donations/:fundraiserId/init')
  async init(
    @CurrentUser() user: JwtUser,
    @Param('fundraiserId') fundraiserId: string,
    @Body(new ZodValidationPipe(createDonationSchema)) body: CreateDonationInput,
  ) {
    const fundraiser = await this.fundraisers.findById(fundraiserId);
    const donor = await this.users.findById(user.sub);
    const webOrigin = this.config.get<string>('WEB_ORIGIN')!;
    const total = body.amount + (body.tip ?? 0);

    const result = await this.payments.init({
      amount: total,
      currency: 'TND',
      description: `Donation for ${fundraiser.title}`,
      orderId: fundraiser.id,
      webhookUrl: `${webOrigin}/api/donations/webhook`,
      successUrl: `${webOrigin}/fundraisers/${fundraiser.id}?donation=success`,
      failUrl: `${webOrigin}/donate/${fundraiser.id}?donation=failed`,
      customer: {
        email: donor.email,
        firstName: donor.name,
        phone: donor.phone,
      },
      metadata: {
        fundraiserId: fundraiser.id,
        donorId: donor.id,
        incognito: String(body.incognito),
        message: body.message ?? '',
        tip: String(body.tip ?? 0),
      },
    });

    await this.donations.createPending(
      donor.id,
      fundraiser.id,
      body,
      result.provider,
      result.paymentRef,
    );

    return result;
  }

  @Public()
  @Post('donations/webhook')
  async webhook(@Body() body: { paymentRef: string; status: 'succeeded' | 'failed' }) {
    const donation =
      body.status === 'succeeded'
        ? await this.donations.markSucceeded(body.paymentRef)
        : await this.donations.markFailed(body.paymentRef);
    if (donation && donation.status === 'succeeded') {
      this.realtime.emitDonation(String(donation.fundraiser), {
        amount: donation.amount,
        message: donation.message,
      });
    }
    return { received: true };
  }

  @Public()
  @Get('fundraisers/:id/donations')
  fundraiserDonations(
    @Param('id') id: string,
    @Query(new ZodValidationPipe(paginationSchema)) q: { page: number; pageSize: number },
  ) {
    return this.donations.listForFundraiser(id, q.page, q.pageSize);
  }

  @Public()
  @Get('fundraisers/:id/support')
  fundraiserSupport(
    @Param('id') id: string,
    @Query(new ZodValidationPipe(paginationSchema)) q: { page: number; pageSize: number },
  ) {
    return this.donations.listSupportForFundraiser(id, q.page, q.pageSize);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me/donations/sent')
  listSent(
    @CurrentUser() user: JwtUser,
    @Query(new ZodValidationPipe(paginationSchema)) q: { page: number; pageSize: number },
  ) {
    return this.donations.listSentByUser(user.sub, q.page, q.pageSize);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me/donations/received')
  listReceived(
    @CurrentUser() user: JwtUser,
    @Query(new ZodValidationPipe(paginationSchema)) q: { page: number; pageSize: number },
  ) {
    return this.donations.listReceivedByOwner(user.sub, q.page, q.pageSize);
  }
}
