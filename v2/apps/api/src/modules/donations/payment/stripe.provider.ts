import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import type {
  InitPaymentParams,
  InitPaymentResult,
  PaymentProvider,
  VerifyResult,
} from './payment-provider.interface';

@Injectable()
export class StripePaymentProvider implements PaymentProvider {
  readonly name = 'stripe';
  private readonly logger = new Logger(StripePaymentProvider.name);
  private readonly stripe: Stripe | null;

  constructor(private readonly config: ConfigService) {
    const key = this.config.get<string>('STRIPE_SECRET_KEY');
    this.stripe = key ? new Stripe(key, { apiVersion: '2024-04-10' }) : null;
  }

  get isConfigured(): boolean {
    return this.stripe !== null;
  }

  async init(params: InitPaymentParams): Promise<InitPaymentResult> {
    if (!this.stripe) throw new Error('Stripe is not configured');
    const session = await this.stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      customer_email: params.customer.email,
      client_reference_id: params.orderId,
      metadata: params.metadata,
      success_url: params.successUrl,
      cancel_url: params.failUrl,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: params.currency.toLowerCase(),
            unit_amount: Math.round(params.amount * 100),
            product_data: {
              name: params.description,
            },
          },
        },
      ],
    });
    return {
      provider: this.name,
      paymentRef: session.id,
      redirectUrl: session.url!,
    };
  }

  async verify(paymentRef: string): Promise<VerifyResult> {
    if (!this.stripe) throw new Error('Stripe is not configured');
    const session = await this.stripe.checkout.sessions.retrieve(paymentRef);
    const status: VerifyResult['status'] =
      session.payment_status === 'paid'
        ? 'succeeded'
        : session.payment_status === 'unpaid'
          ? 'pending'
          : 'failed';
    return {
      paymentRef,
      status,
      amount: (session.amount_total ?? 0) / 100,
    };
  }
}
