import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import type {
  InitPaymentParams,
  InitPaymentResult,
  PaymentProvider,
  VerifyResult,
} from './payment-provider.interface';

@Injectable()
export class MockPaymentProvider implements PaymentProvider {
  readonly name = 'mock';
  private readonly logger = new Logger(MockPaymentProvider.name);
  private readonly store = new Map<string, { amount: number; status: VerifyResult['status'] }>();
  private readonly webOrigin: string;

  constructor(config: ConfigService) {
    this.webOrigin = config.get<string>('WEB_ORIGIN') ?? 'http://localhost:3000';
  }

  async init(params: InitPaymentParams): Promise<InitPaymentResult> {
    const paymentRef = randomUUID();
    this.store.set(paymentRef, { amount: params.amount, status: 'succeeded' });
    this.logger.log(`Mock payment initialised ref=${paymentRef} amount=${params.amount}`);
    return {
      provider: this.name,
      paymentRef,
      redirectUrl: `${this.webOrigin}/donate/success?ref=${paymentRef}&order=${params.orderId}`,
    };
  }

  async verify(paymentRef: string): Promise<VerifyResult> {
    const entry = this.store.get(paymentRef);
    if (!entry) return { paymentRef, status: 'failed', amount: 0 };
    return { paymentRef, status: entry.status, amount: entry.amount };
  }
}
