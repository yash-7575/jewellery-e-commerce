import crypto from "crypto";
import Razorpay from "razorpay";
import { AbstractPaymentProvider, PaymentSessionStatus } from "@medusajs/framework/utils";
import type {
  AuthorizePaymentInput,
  AuthorizePaymentOutput,
  CancelPaymentInput,
  CancelPaymentOutput,
  CapturePaymentInput,
  CapturePaymentOutput,
  DeletePaymentInput,
  DeletePaymentOutput,
  GetPaymentStatusInput,
  GetPaymentStatusOutput,
  InitiatePaymentInput,
  InitiatePaymentOutput,
  Logger,
  ProviderWebhookPayload,
  RefundPaymentInput,
  RefundPaymentOutput,
  RetrievePaymentInput,
  RetrievePaymentOutput,
  UpdatePaymentInput,
  UpdatePaymentOutput,
  WebhookActionResult,
} from "@medusajs/framework/types";

export interface RazorpayOptions {
  key_id: string;
  key_secret: string;
  webhook_secret?: string;
}

type InjectedDependencies = {
  logger: Logger;
};

class RazorpayPaymentProviderService extends AbstractPaymentProvider<RazorpayOptions> {
  static identifier = "razorpay";

  protected readonly logger_: Logger;
  protected readonly options_: RazorpayOptions;
  protected readonly client_: Razorpay | null;

  constructor(container: InjectedDependencies, options: RazorpayOptions) {
    super(container, options);
    this.logger_ = container.logger;
    this.options_ = options;
    this.client_ =
      options.key_id && options.key_secret
        ? new Razorpay({
            key_id: options.key_id,
            key_secret: options.key_secret,
          })
        : null;
  }

  private getClient(): Razorpay {
    if (!this.client_) {
      throw new Error(
        "Razorpay payment provider is not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in backend/.env.",
      );
    }
    return this.client_;
  }

  private verifySignature(orderId: string, paymentId: string, signature: string): boolean {
    if (!this.options_.key_secret) return false;
    const expected = crypto
      .createHmac("sha256", this.options_.key_secret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    const expectedBuf = Buffer.from(expected, "utf8");
    const actualBuf = Buffer.from(signature, "utf8");
    if (expectedBuf.length !== actualBuf.length) return false;
    return crypto.timingSafeEqual(expectedBuf, actualBuf);
  }

  async initiatePayment(input: InitiatePaymentInput): Promise<InitiatePaymentOutput> {
    const { amount, currency_code, context } = input;
    const client = this.getClient();

    // Medusa v2 stores amounts in major currency units (whole INR rupees).
    // Razorpay expects minor units (paise).
    const amountInPaise = Math.round(Number(amount) * 100);
    const currency = (currency_code || "INR").toUpperCase();

    const order = await client.orders.create({
      amount: amountInPaise,
      currency,
      receipt: `sanshubh_${Date.now()}`,
      notes: {
        customer_id: context?.customer?.id ?? "",
      },
    });

    return {
      id: order.id,
      data: {
        id: order.id,
        razorpay_order_id: order.id,
        amount: order.amount,
        currency: order.currency,
        key_id: this.options_.key_id,
        status: order.status,
      },
    };
  }

  async authorizePayment(input: AuthorizePaymentInput): Promise<AuthorizePaymentOutput> {
    const data = (input.data ?? {}) as Record<string, unknown>;
    const razorpayOrderId = String(data.razorpay_order_id ?? data.id ?? "");
    const razorpayPaymentId = String(data.razorpay_payment_id ?? "");
    const razorpaySignature = String(data.razorpay_signature ?? "");

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return {
        status: PaymentSessionStatus.PENDING,
        data,
      };
    }

    const valid = this.verifySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);
    if (!valid) {
      throw new Error("Invalid Razorpay payment signature.");
    }

    return {
      status: PaymentSessionStatus.AUTHORIZED,
      data: {
        ...data,
        razorpay_order_id: razorpayOrderId,
        razorpay_payment_id: razorpayPaymentId,
        razorpay_signature: razorpaySignature,
        verified: true,
      },
    };
  }

  async capturePayment(input: CapturePaymentInput): Promise<CapturePaymentOutput> {
    const data = (input.data ?? {}) as Record<string, unknown>;
    const paymentId = String(data.razorpay_payment_id ?? "");
    const amount = Number(data.amount ?? 0);
    const currency = String(data.currency ?? "INR").toUpperCase();

    if (paymentId && this.client_) {
      try {
        const payment = await this.client_.payments.fetch(paymentId);
        if (payment.status !== "captured" && amount > 0) {
          await this.client_.payments.capture(paymentId, amount, currency);
        }
      } catch (err) {
        this.logger_.warn(`Razorpay capture check skipped for ${paymentId}: ${String(err)}`);
      }
    }

    return { data: { ...data, status: "captured" } };
  }

  async cancelPayment(input: CancelPaymentInput): Promise<CancelPaymentOutput> {
    return { data: { ...(input.data ?? {}), status: "canceled" } };
  }

  async deletePayment(input: DeletePaymentInput): Promise<DeletePaymentOutput> {
    return { data: input.data };
  }

  async refundPayment(input: RefundPaymentInput): Promise<RefundPaymentOutput> {
    const data = (input.data ?? {}) as Record<string, unknown>;
    const paymentId = String(data.razorpay_payment_id ?? "");
    if (!paymentId) {
      throw new Error("Cannot refund Razorpay payment without razorpay_payment_id.");
    }
    const client = this.getClient();
    const amountInPaise = Math.round(Number(input.amount) * 100);
    const refund = await client.payments.refund(paymentId, { amount: amountInPaise });
    return {
      data: {
        ...data,
        refund_id: refund.id,
        refund_status: refund.status,
      },
    };
  }

  async retrievePayment(input: RetrievePaymentInput): Promise<RetrievePaymentOutput> {
    const data = (input.data ?? {}) as Record<string, unknown>;
    const orderId = String(data.razorpay_order_id ?? data.id ?? "");
    if (orderId && this.client_) {
      const order = await this.client_.orders.fetch(orderId);
      return { data: { ...data, status: order.status } };
    }
    return { data };
  }

  async updatePayment(input: UpdatePaymentInput): Promise<UpdatePaymentOutput> {
    const data = (input.data ?? {}) as Record<string, unknown>;
    // Preserve verification fields sent from storefront checkout before authorizePayment
    if (data.razorpay_payment_id && data.razorpay_signature) {
      return { data };
    }
    const initiated = await this.initiatePayment({
      amount: input.amount,
      currency_code: input.currency_code,
      context: input.context,
    });
    return { data: initiated.data };
  }

  async getPaymentStatus(input: GetPaymentStatusInput): Promise<GetPaymentStatusOutput> {
    const data = (input.data ?? {}) as Record<string, unknown>;
    if (data.status === "captured") {
      return { status: PaymentSessionStatus.CAPTURED };
    }
    if (data.verified === true) {
      return { status: PaymentSessionStatus.AUTHORIZED };
    }
    if (data.status === "canceled") {
      return { status: PaymentSessionStatus.CANCELED };
    }
    return { status: PaymentSessionStatus.PENDING };
  }

  async getWebhookActionAndData(
    payload: ProviderWebhookPayload["payload"],
  ): Promise<WebhookActionResult> {
    const body = payload.data as Record<string, unknown>;
    const event = String(body?.event ?? "");
    const paymentEntity = (
      (body?.payload as Record<string, unknown> | undefined)?.payment as
        | Record<string, unknown>
        | undefined
    )?.entity as Record<string, unknown> | undefined;

    const sessionId = String(paymentEntity?.order_id ?? "");
    const amountPaise = Number(paymentEntity?.amount ?? 0);

    if (event === "payment.captured" && sessionId) {
      return {
        action: "captured",
        data: { session_id: sessionId, amount: amountPaise / 100 },
      };
    }
    if (event === "payment.authorized" && sessionId) {
      return {
        action: "authorized",
        data: { session_id: sessionId, amount: amountPaise / 100 },
      };
    }
    return { action: "not_supported" };
  }
}

export default RazorpayPaymentProviderService;
