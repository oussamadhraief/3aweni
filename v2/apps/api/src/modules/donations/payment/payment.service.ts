import { Inject, Injectable, Logger } from '@nestjs/common';
import { MockPaymentProvider } from './mock.provider';
import { StripePaymentProvider } from './stripe.provider';
import type {
  InitPaymentParams,
  InitPaymentResult,
  PaymentProvider,
  VerifyResult,
} from './payment-provider.interface';

@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);

  constructor(
    private readonly stripe: StripePaymentProvider,
    private readonly mock: MockPaymentProvider,
  ) {}

  private provider(): PaymentProvider {
    if (this.stripe.isConfigured) return this.stripe;
    this.logger.warn('Stripe not configured, using mock payment provider');
    return this.mock;
  }

  init(params: InitPaymentParams): Promise<InitPaymentResult> {
    return this.provider().init(params);
  }

  verify(paymentRef: string): Promise<VerifyResult> {
    return this.provider().verify(paymentRef);
  }
}
