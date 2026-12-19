/**
 * Idempotent seed script for the Brand Builder Workbook Stripe Products and Prices.
 *
 * Usage (PowerShell):
 *   $env:STRIPE_SECRET_KEY='sk_test_xxx'; npx tsx scripts/seed-stripe-products.ts
 *
 * A key set in the shell takes precedence over .env.local. Use sk_live_xxx for live mode.
 * Re-running is safe: existing prices are found by lookup_key and never duplicated.
 */

import Stripe from 'stripe';
import { config } from 'dotenv';
import path from 'path';
import {
  WORKBOOK_PRODUCTS,
  WORKBOOK_DISPLAY_ORDER,
  type WorkbookSku,
} from '../src/lib/workbook-products';

config({ path: path.resolve(process.cwd(), '.env.local') });

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-08-26.dahlia',
  httpClient: Stripe.createFetchHttpClient(),
});

const STRIPE_COPY: Readonly<Record<WorkbookSku, { name: string; description: string }>> = {
  single: {
    name: 'Brand Builder Workbook - Single',
    description: 'One printed copy of The Complete Brand Builder Workbook, shipped to you.',
  },
  group_10_pack: {
    name: 'Brand Builder Workbook - Group 10-Pack',
    description: 'Ten printed copies of The Complete Brand Builder Workbook, shipped to one address.',
  },
  bundle_kit: {
    name: 'Brand Builder Workbook - Bundle Kit',
    description:
      'Printed workbook, digital copy, access to the Complete Brand Builder learning modules and a 30-minute strategy session.',
  },
};

interface SeedResult {
  sku: WorkbookSku;
  envVar: string;
  priceId: string;
  status: 'created' | 'exists';
}

async function seedSku(sku: WorkbookSku): Promise<SeedResult> {
  const product = WORKBOOK_PRODUCTS[sku];
  const lookupKey = `workbook_${sku}`;

  const existing = await stripe.prices.list({
    lookup_keys: [lookupKey],
    limit: 1,
    active: true,
  });
  if (existing.data[0]) {
    return { sku, envVar: product.priceEnvVar, priceId: existing.data[0].id, status: 'exists' };
  }

  const copy = STRIPE_COPY[sku];
  const stripeProduct = await stripe.products.create({
    name: copy.name,
    description: copy.description,
    metadata: { sku, tier: product.tier },
  });

  const price = await stripe.prices.create({
    product: stripeProduct.id,
    unit_amount: product.priceCents,
    currency: 'usd',
    lookup_key: lookupKey,
    metadata: { sku, tier: product.tier },
  });

  return { sku, envVar: product.priceEnvVar, priceId: price.id, status: 'created' };
}

async function main(): Promise<void> {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    console.error('STRIPE_SECRET_KEY env var is required.');
    process.exit(1);
  }

  const account = await stripe.accounts.retrieve(null);
  console.log(`Seeding into Stripe account: ${account.id} (${account.email ?? 'no email on file'})`);
  console.log(`Mode: ${key.startsWith('sk_live_') ? 'LIVE' : 'TEST'}\n`);

  const results: SeedResult[] = [];
  for (const sku of WORKBOOK_DISPLAY_ORDER) {
    const result = await seedSku(sku);
    results.push(result);
    console.log(`[${result.status.toUpperCase()}] ${result.sku} -> ${result.priceId}`);
  }

  console.log('\nDone. Add these Price IDs to .env.local and wrangler.jsonc vars:\n');
  for (const r of results) {
    console.log(`${r.envVar}=${r.priceId}`);
  }
  console.log('\nThe old STRIPE_PRICE_DIGITAL / PRINTED / BUNDLE prices stay active until you archive them.');
}

main().catch((err) => {
  console.error('Seed script failed:', err);
  process.exit(1);
});