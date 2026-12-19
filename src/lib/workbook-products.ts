export type WorkbookSku = "single" | "group_10_pack" | "bundle_kit";

export interface WorkbookProduct {
  sku: WorkbookSku;
  /** Value stored in workbook_orders.tier and read by the webhook, success page and download route. */
  tier: "printed" | "bundle";
  name: string;
  summary: string;
  buttonLabel: string;
  quantityLabel: string;
  /** Environment variable that holds this product's Stripe Price ID. */
  priceEnvVar: string;
  /** Display only. The Stripe Price is the source of truth, so keep these in sync. */
  priceCents: number;
  /** Flat US shipping per unit. */
  shippingCents: number;
  copiesPerUnit: number;
  maxUnits: number;
}

export const WORKBOOK_PRODUCTS: Readonly<Record<WorkbookSku, WorkbookProduct>> = {
  single: {
    sku: "single",
    tier: "printed",
    name: "Single Workbook",
    summary: "One printed copy of The Complete Brand Builder Workbook.",
    buttonLabel: "Buy Single",
    quantityLabel: "Qty",
    priceEnvVar: "STRIPE_PRICE_SINGLE",
    priceCents: 17900,
    shippingCents: 800,
    copiesPerUnit: 1,
    maxUnits: 1,
  },
  group_10_pack: {
    sku: "group_10_pack",
    tier: "printed",
    name: "Group 10-Pack",
    summary: "Ten printed workbooks shipped to one address.",
    buttonLabel: "Buy 10-Pack",
    quantityLabel: "Packs",
    priceEnvVar: "STRIPE_PRICE_GROUP_10_PACK",
    priceCents: 159000,
    shippingCents: 2500,
    copiesPerUnit: 10,
    maxUnits: 10,
  },
  bundle_kit: {
    sku: "bundle_kit",
    tier: "bundle",
    name: "Bundle Kit",
    summary:
      "Printed workbook, digital copy, access to the Complete Brand Builder learning modules and a 30-minute strategy session.",
    buttonLabel: "Buy Bundle Kit",
    quantityLabel: "Qty",
    priceEnvVar: "STRIPE_PRICE_BUNDLE_KIT",
    priceCents: 49900,
    shippingCents: 800,
    copiesPerUnit: 1,
    maxUnits: 1,
  },
};

export const WORKBOOK_DISPLAY_ORDER: readonly WorkbookSku[] = [
  "single",
  "group_10_pack",
  "bundle_kit",
];

export function isWorkbookSku(value: unknown): value is WorkbookSku {
  return (
    typeof value === "string" &&
    Object.prototype.hasOwnProperty.call(WORKBOOK_PRODUCTS, value)
  );
}

export function formatUsd(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}