import type { PhysicalCopyOrder } from "../../drizzle/schema";
import { ENV } from "./env";

export const PHYSICAL_COPY_PRICE_CENTS = 9900;
export const PHYSICAL_COPY_PRICE_LABEL = "$99 USD";

export async function createPhysicalCopyCheckoutSession(order: PhysicalCopyOrder, origin: string) {
  if (!ENV.stripeCheckoutEnabled) {
    return {
      mode: "draft" as const,
      message: "Payment checkout is intentionally disabled while Stripe setup remains in draft.",
    };
  }
  if (!ENV.stripeSecretKey) {
    throw new Error("Stripe checkout is enabled but no server key is configured");
  }

  const { default: Stripe } = await import("stripe");
  const stripe = new Stripe(ENV.stripeSecretKey);
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: order.purchaserEmail,
    client_reference_id: order.requestToken,
    allow_promotion_codes: true,
    shipping_address_collection: { allowed_countries: ["US", "CA"] },
    line_items: [{
      quantity: 1,
      price_data: {
        currency: "usd",
        unit_amount: PHYSICAL_COPY_PRICE_CENTS,
        product_data: { name: "UOA Family Physical Journal Copy" },
      },
    }],
    metadata: {
      order_token: order.requestToken,
      student_name: order.studentName,
      purchaser_email: order.purchaserEmail,
    },
    success_url: `${origin}/family-copy?checkout=success&order=${order.requestToken}&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/family-copy?checkout=cancelled&order=${order.requestToken}`,
  });

  if (!session.url) throw new Error("Stripe did not return a checkout URL");
  return { mode: "checkout" as const, sessionId: session.id, checkoutUrl: session.url };
}
