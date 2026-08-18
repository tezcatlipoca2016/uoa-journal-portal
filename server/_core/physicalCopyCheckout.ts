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
  if (!ENV.stripeSecretKey || typeof fetch !== "function") {
    throw new Error("Stripe checkout is enabled but server configuration is incomplete");
  }

  const parameters = new URLSearchParams();
  parameters.set("mode", "payment");
  parameters.set("customer_email", order.purchaserEmail);
  parameters.set("client_reference_id", order.requestToken);
  parameters.set("allow_promotion_codes", "true");
  parameters.set("shipping_address_collection[allowed_countries][0]", "US");
  parameters.set("shipping_address_collection[allowed_countries][1]", "CA");
  parameters.set("line_items[0][quantity]", "1");
  parameters.set("line_items[0][price_data][currency]", "usd");
  parameters.set("line_items[0][price_data][unit_amount]", String(PHYSICAL_COPY_PRICE_CENTS));
  parameters.set("line_items[0][price_data][product_data][name]", "UOA Family Physical Journal Copy");
  parameters.set("metadata[order_token]", order.requestToken);
  parameters.set("metadata[student_name]", order.studentName);
  parameters.set("metadata[purchaser_email]", order.purchaserEmail);
  parameters.set("success_url", `${origin}/family-copy?checkout=success&order=${order.requestToken}&session_id={CHECKOUT_SESSION_ID}`);
  parameters.set("cancel_url", `${origin}/family-copy?checkout=cancelled&order=${order.requestToken}`);

  const response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${ENV.stripeSecretKey}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: parameters.toString(),
  });
  if (!response.ok) throw new Error("Stripe could not create the checkout session");
  const session = await response.json() as { id?: string; url?: string };
  if (!session.id || !session.url) throw new Error("Stripe did not return a checkout URL");
  return { mode: "checkout" as const, sessionId: session.id, checkoutUrl: session.url };
}
