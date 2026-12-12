import { env } from "@/env";
import { absoluteUrl } from "@/server/app-url";
import {
  type CreatePaymentInput,
  type PaymentProvider,
  type PaymentSnapshot,
  VippsClient,
  VippsError,
} from "./vipps";

/**
 * In-memory stand-in for Vipps, used in development when no Vipps keys are
 * configured. The customer is sent to /booking/vipps-mock to approve/abort.
 */
class MockPaymentProvider implements PaymentProvider {
  readonly name = "mock" as const;

  private get store() {
    const g = globalThis as unknown as {
      __mockVippsPayments?: Map<
        string,
        PaymentSnapshot & { amountOre: number }
      >;
    };
    g.__mockVippsPayments ??= new Map();
    return g.__mockVippsPayments;
  }

  private find(reference: string) {
    const payment = this.store.get(reference);
    if (!payment) {
      throw new VippsError("Mock payment not found", 404, { reference });
    }
    return payment;
  }

  async createPayment(input: CreatePaymentInput) {
    this.store.set(input.reference, {
      amountOre: input.amountOre,
      state: "CREATED",
      authorizedOre: 0,
      capturedOre: 0,
      refundedOre: 0,
      cancelledOre: 0,
      captureGuaranteedUntil: null,
    });
    const params = new URLSearchParams({
      reference: input.reference,
      returnUrl: input.returnUrl,
    });
    return { redirectUrl: absoluteUrl(`/booking/vipps-mock?${params}`) };
  }

  async getPayment(reference: string): Promise<PaymentSnapshot> {
    const { amountOre, ...snapshot } = this.find(reference);
    void amountOre;
    return snapshot;
  }

  /** Simulates the customer's action in the Vipps app. */
  resolve(reference: string, approve: boolean) {
    const payment = this.find(reference);
    if (payment.state !== "CREATED") return;
    if (approve) {
      payment.state = "AUTHORIZED";
      payment.authorizedOre = payment.amountOre;
      payment.captureGuaranteedUntil = new Date(Date.now() + 7 * 86_400_000);
    } else {
      payment.state = "ABORTED";
    }
  }

  async capture(reference: string, amountOre: number) {
    const p = this.find(reference);
    if (p.state !== "AUTHORIZED")
      throw new VippsError("Not authorized", 400, {});
    if (p.capturedOre + p.cancelledOre + amountOre > p.authorizedOre) {
      throw new VippsError("Capture amount too high", 400, {});
    }
    p.capturedOre += amountOre;
  }

  async refund(reference: string, amountOre: number) {
    const p = this.find(reference);
    if (p.refundedOre + amountOre > p.capturedOre) {
      throw new VippsError("Refund amount too high", 400, {});
    }
    p.refundedOre += amountOre;
  }

  async cancel(reference: string) {
    const p = this.find(reference);
    if (p.state === "CREATED") {
      p.state = "TERMINATED";
      return;
    }
    if (p.capturedOre > 0) throw new VippsError("Already captured", 400, {});
    p.cancelledOre = p.authorizedOre - p.capturedOre;
  }
}

let provider: PaymentProvider | null = null;

export function isVippsConfigured(): boolean {
  return Boolean(
    env.VIPPS_CLIENT_ID &&
    env.VIPPS_CLIENT_SECRET &&
    env.VIPPS_SUBSCRIPTION_KEY &&
    env.VIPPS_MERCHANT_SERIAL_NUMBER,
  );
}

export function getPaymentProvider(): PaymentProvider {
  if (provider) return provider;
  if (isVippsConfigured()) {
    provider = new VippsClient({
      clientId: env.VIPPS_CLIENT_ID!,
      clientSecret: env.VIPPS_CLIENT_SECRET!,
      subscriptionKey: env.VIPPS_SUBSCRIPTION_KEY!,
      merchantSerialNumber: env.VIPPS_MERCHANT_SERIAL_NUMBER!,
      environment: env.VIPPS_ENVIRONMENT,
    });
  } else if (env.NODE_ENV === "production") {
    throw new Error("Vipps er ikke konfigurert (VIPPS_* mangler).");
  } else {
    provider = new MockPaymentProvider();
  }
  return provider;
}

export function getMockPaymentProvider(): MockPaymentProvider | null {
  if (isVippsConfigured() || env.NODE_ENV === "production") return null;
  const p = getPaymentProvider();
  return p instanceof MockPaymentProvider ? p : null;
}
