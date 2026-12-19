import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { AFFILIATE_COOKIE, normalizeAffiliateCode } from "@/lib/affiliates";
import {
  WORKBOOK_PRODUCTS,
  isWorkbookSku,
  type WorkbookSku,
} from "@/lib/workbook-products";

function getStripeClient(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error("STRIPE_SECRET_KEY is not configured");
  }
  return new Stripe(key, {
    apiVersion: "2026-08-26.dahlia",
    httpClient: Stripe.createFetchHttpClient(),
  });
}

/** Commission owed per unit sold through an affiliate link, in cents. Paid manually. Server-only. */
const COMMISSION_CENTS: Readonly<Record<WorkbookSku, number>> = {
  single: 7500,
  group_10_pack: 100000,
  bundle_kit: 10000,
};

interface CheckoutRequestBody {
  sku?: unknown;
  email?: unknown;
  quantity?: unknown;
}

function isValidUnits(value: unknown, max: number): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= max
  );
}

export async function POST(req: NextRequest) {
  let body: CheckoutRequestBody;
  try {
    body = (await req.json()) as CheckoutRequestBody;
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { sku, email, quantity } = body;

  if (!isWorkbookSku(sku)) {
    return NextResponse.json({ error: "Invalid product" }, { status: 400 });
  }

  const product = WORKBOOK_PRODUCTS[sku];
  const priceId = process.env[product.priceEnvVar];

  if (!priceId) {
    console.error(
      `[checkout/workbook] Missing Stripe Price ID env var ${product.priceEnvVar} for sku: ${sku}`,
    );
    return NextResponse.json({ error: "Checkout not configured" }, { status: 500 });
  }

  const units: unknown = quantity ?? 1;
  if (!isValidUnits(units, product.maxUnits)) {
    return NextResponse.json(
      { error: `Quantity must be an integer between 1 and ${product.maxUnits}` },
      { status: 400 },
    );
  }

  const customerEmail =
    typeof email === "string" && email.trim() ? email.trim() : undefined;

  const copies = product.copiesPerUnit * units;
  const affiliate = normalizeAffiliateCode(req.cookies.get(AFFILIATE_COOKIE)?.value);

  const metadata: Record<string, string> = {
    tier: product.tier,
    sku,
    quantity: String(copies),
    units: String(units),
  };
  if (affiliate) {
    metadata.affiliate = affiliate;
    metadata.commission_cents = String(COMMISSION_CENTS[sku] * units);
  }

  const origin = req.headers.get("origin") ?? "https://www.boguesgroup.com";

  try {
    const stripe = getStripeClient();

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      customer_email: customerEmail,
      phone_number_collection: { enabled: true },
      shipping_address_collection: { allowed_countries: ["US"] },
      shipping_options: [
        {
          shipping_rate_data: {
            type: "fixed_amount",
            fixed_amount: {
              amount: product.shippingCents * units,
              currency: "usd",
            },
            display_name: "Standard shipping (US)",
          },
        },
      ],
      line_items: [{ price: priceId, quantity: units }],
      metadata,
      payment_intent_data: { metadata },
      success_url: `${origin}/brand-builder-hub/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/brand-builder-hub?checkout=cancelled`,
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("[checkout/workbook] error:", err);
    return NextResponse.json(
      { error: "Failed to create checkout session" },
      { status: 500 },
    );
  }
}