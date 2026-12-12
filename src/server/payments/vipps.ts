import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/**
 * Minimal Vipps MobilePay ePayment API client.
 *
 * Flow used by the booking system (reserve capture, as required by Vipps):
 *   create -> customer approves -> AUTHORIZED (reserved)
 *   -> capture when the flight is completed
 *   -> cancel (uncaptured) / refund (captured) when a booking is cancelled.
 *
 * Docs: https://developer.vippsmobilepay.com/docs/APIs/epayment-api/
 */

export type VippsPaymentState =
  | "CREATED"
  | "AUTHORIZED"
  | "ABORTED"
  | "EXPIRED"
  | "TERMINATED";

export type PaymentSnapshot = {
  state: VippsPaymentState;
  authorizedOre: number;
  capturedOre: number;
  refundedOre: number;
  cancelledOre: number;
  captureGuaranteedUntil: Date | null;
};

export type CreatePaymentInput = {
  reference: string;
  amountOre: number;
  description: string;
  returnUrl: string;
  phoneNumber?: string;
};

export interface PaymentProvider {
  readonly name: "vipps" | "mock";
  createPayment(input: CreatePaymentInput): Promise<{ redirectUrl: string }>;
  getPayment(reference: string): Promise<PaymentSnapshot>;
  capture(reference: string, amountOre: number): Promise<void>;
  refund(reference: string, amountOre: number): Promise<void>;
  cancel(reference: string): Promise<void>;
}

export type VippsConfig = {
  clientId: string;
  clientSecret: string;
  subscriptionKey: string;
  merchantSerialNumber: string;
  environment: "test" | "production";
};

export class VippsError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly body: unknown,
  ) {
    super(message);
    this.name = "VippsError";
  }
}

const SYSTEM_HEADERS = {
  "Vipps-System-Name": "drammen-flyklubb",
  "Vipps-System-Version": "1.0.0",
  "Vipps-System-Plugin-Name": "enhs-booking",
  "Vipps-System-Plugin-Version": "1.0.0",
};

type Amount = { currency: string; value: number };
type GetPaymentResponse = {
  state: VippsPaymentState;
  aggregate: {
    authorizedAmount: Amount;
    capturedAmount: Amount;
    refundedAmount: Amount;
    cancelledAmount: Amount;
  };
  captureGuaranteedUntil?: string;
};

/** Normalizes a Norwegian phone number to MSISDN (e.g. 4712345678) if possible. */
export function toMsisdn(phone: string): string | undefined {
  const digits = phone
    .replace(/[\s()-]/g, "")
    .replace(/^\+/, "")
    .replace(/^00/, "");
  if (/^[49]\d{7}$/.test(digits)) return `47${digits}`;
  if (/^47[49]\d{7}$/.test(digits)) return digits;
  return undefined;
}

export class VippsClient implements PaymentProvider {
  readonly name = "vipps" as const;
  private token: { value: string; expiresAt: number } | null = null;

  constructor(private readonly config: VippsConfig) {}

  get baseUrl() {
    return this.config.environment === "production"
      ? "https://api.vipps.no"
      : "https://apitest.vipps.no";
  }

  private async getAccessToken(): Promise<string> {
    if (this.token && this.token.expiresAt - 60_000 > Date.now()) {
      return this.token.value;
    }
    const res = await fetch(`${this.baseUrl}/accesstoken/get`, {
      method: "POST",
      headers: {
        client_id: this.config.clientId,
        client_secret: this.config.clientSecret,
        "Ocp-Apim-Subscription-Key": this.config.subscriptionKey,
        "Merchant-Serial-Number": this.config.merchantSerialNumber,
        ...SYSTEM_HEADERS,
      },
      body: "",
    });
    if (!res.ok) {
      throw new VippsError(
        `Vipps access token failed (${res.status})`,
        res.status,
        await safeBody(res),
      );
    }
    const json = (await res.json()) as {
      access_token: string;
      expires_in: string | number;
    };
    this.token = {
      value: json.access_token,
      expiresAt: Date.now() + Number(json.expires_in) * 1000,
    };
    return this.token.value;
  }

  async request<T>(
    method: "GET" | "POST" | "DELETE",
    path: string,
    body?: unknown,
    idempotencyKey?: string,
    retried = false,
  ): Promise<T> {
    const token = await this.getAccessToken();
    const res = await fetch(`${this.baseUrl}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "Ocp-Apim-Subscription-Key": this.config.subscriptionKey,
        "Merchant-Serial-Number": this.config.merchantSerialNumber,
        ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
        ...SYSTEM_HEADERS,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (res.status === 401 && !retried) {
      this.token = null;
      return this.request(method, path, body, idempotencyKey, true);
    }
    if (!res.ok) {
      const errorBody = await safeBody(res);
      console.error("[vipps] request failed", {
        method,
        path,
        status: res.status,
        body: errorBody,
      });
      throw new VippsError(
        `Vipps ${method} ${path} feilet (${res.status})`,
        res.status,
        errorBody,
      );
    }
    const text = await res.text();
    return (text ? JSON.parse(text) : undefined) as T;
  }

  async createPayment(input: CreatePaymentInput) {
    const res = await this.request<{ redirectUrl: string }>(
      "POST",
      "/epayment/v1/payments",
      {
        amount: { currency: "NOK", value: input.amountOre },
        paymentMethod: { type: "WALLET" },
        reference: input.reference,
        returnUrl: input.returnUrl,
        userFlow: "WEB_REDIRECT",
        paymentDescription: input.description.slice(0, 100),
        ...(input.phoneNumber
          ? { customer: { phoneNumber: input.phoneNumber } }
          : {}),
      },
      `${input.reference}-create`,
    );
    return { redirectUrl: res.redirectUrl };
  }

  async getPayment(reference: string): Promise<PaymentSnapshot> {
    const res = await this.request<GetPaymentResponse>(
      "GET",
      `/epayment/v1/payments/${encodeURIComponent(reference)}`,
    );
    return {
      state: res.state,
      authorizedOre: res.aggregate.authorizedAmount.value,
      capturedOre: res.aggregate.capturedAmount.value,
      refundedOre: res.aggregate.refundedAmount.value,
      cancelledOre: res.aggregate.cancelledAmount.value,
      captureGuaranteedUntil: res.captureGuaranteedUntil
        ? new Date(res.captureGuaranteedUntil)
        : null,
    };
  }

  async capture(reference: string, amountOre: number) {
    await this.request(
      "POST",
      `/epayment/v1/payments/${encodeURIComponent(reference)}/capture`,
      { modificationAmount: { currency: "NOK", value: amountOre } },
      `${reference}-capture-${amountOre}`,
    );
  }

  async refund(reference: string, amountOre: number) {
    await this.request(
      "POST",
      `/epayment/v1/payments/${encodeURIComponent(reference)}/refund`,
      { modificationAmount: { currency: "NOK", value: amountOre } },
      `${reference}-refund-${amountOre}`,
    );
  }

  async cancel(reference: string) {
    await this.request(
      "POST",
      `/epayment/v1/payments/${encodeURIComponent(reference)}/cancel`,
      {},
      `${reference}-cancel`,
    );
  }
}

async function safeBody(res: Response): Promise<unknown> {
  const text = await res.text().catch(() => "");
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/**
 * Verifies a Vipps webhook delivery (HMAC-SHA256 over date, host and body hash).
 * https://developer.vippsmobilepay.com/docs/APIs/webhooks-api/request-authentication/
 */
export function verifyVippsWebhook(opts: {
  secret: string;
  method: string;
  pathAndQuery: string;
  host: string;
  date: string | null;
  contentSha256: string | null;
  authorization: string | null;
  rawBody: string;
}): boolean {
  if (!opts.date || !opts.contentSha256 || !opts.authorization) return false;

  const contentHash = createHash("sha256")
    .update(opts.rawBody)
    .digest("base64");
  if (!safeEqual(contentHash, opts.contentSha256)) return false;

  const stringToSign = `${opts.method}\n${opts.pathAndQuery}\n${opts.date};${opts.host};${opts.contentSha256}`;
  const signature = createHmac("sha256", opts.secret)
    .update(stringToSign)
    .digest("base64");
  const expected = `HMAC-SHA256 SignedHeaders=x-ms-date;host;x-ms-content-sha256&Signature=${signature}`;
  return safeEqual(expected, opts.authorization);
}

function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}
