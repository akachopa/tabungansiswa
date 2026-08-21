export type InvoiceInput = {
  schoolId: number;
  amount: number;
  description: string;
};

export type PaymentResult = {
  provider: string;
  reference: string;
  checkoutUrl?: string;
  status: "pending" | "paid" | "failed";
};

export interface PaymentGateway {
  createInvoice(input: InvoiceInput): Promise<PaymentResult>;
  handleWebhook(payload: unknown): Promise<{ reference: string; status: "paid" | "failed" }>;
}

export class ManualPaymentGateway implements PaymentGateway {
  async createInvoice(input: InvoiceInput): Promise<PaymentResult> {
    return {
      provider: "manual",
      reference: `MAN-${input.schoolId}-${Date.now()}`,
      status: "pending",
    };
  }
  async handleWebhook(payload: unknown) {
    const body = payload as { reference?: string; status?: "paid" | "failed" };
    return { reference: body.reference || "", status: body.status || "failed" };
  }
}

export function paymentGateway(): PaymentGateway {
  const provider = process.env.PAYMENT_PROVIDER || "manual";
  if (provider === "manual") return new ManualPaymentGateway();
  return new ManualPaymentGateway();
}
