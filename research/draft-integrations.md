# Draft Integration Notes

## Stripe Checkout

The draft physical-copy purchase should create a server-side Stripe Checkout Session in `payment` mode with a fixed, server-owned $99 USD line item. The Session should include a publicly reachable success URL, cancellation URL, customer email prefill when available, shipping-address collection, and fulfillment metadata. Payment activation remains deferred until the Stripe sandbox is claimed and the payment configuration is reviewed.

Source: [Stripe Checkout Session API](https://docs.stripe.com/api/checkout/sessions/create) and [Stripe Checkout quickstart](https://docs.stripe.com/checkout/quickstart).

## Password-Reset Email Delivery

The provider-ready implementation will use the Resend Node SDK with the `RESEND_API_KEY` environment variable, a verified sender domain, and `Contact@universaloneacademy.com` as the configured sender. The reset sender will await the provider response, check `{ data, error }`, and use an idempotency key to avoid duplicate sends. Until a Resend key and verified sending domain are provided, the route will record a safe development fallback rather than expose reset tokens to visitors.

Source: [Resend Node guide](https://resend.com/docs/send-with-nodejs) and [Resend send-email API](https://resend.com/docs/api-reference/emails/send-email).
