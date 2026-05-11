export interface InitPaymentParams {
  amount: number;
  currency: 'TND' | 'USD' | 'EUR';
  description: string;
  orderId: string;
  webhookUrl: string;
  successUrl: string;
  failUrl: string;
  customer: {
    email: string;
    firstName?: string;
    lastName?: string;
    phone?: string;
  };
  metadata?: Record<string, string>;
}

export interface InitPaymentResult {
  provider: string;
  paymentRef: string;
  redirectUrl: string;
}

export interface VerifyResult {
  paymentRef: string;
  status: 'succeeded' | 'failed' | 'pending';
  amount: number;
}

export interface PaymentProvider {
  name: string;
  init(params: InitPaymentParams): Promise<InitPaymentResult>;
  verify(paymentRef: string): Promise<VerifyResult>;
}
