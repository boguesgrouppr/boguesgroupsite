"use client";

import { useState, useEffect } from "react";
import { WORKBOOK_PRODUCTS, type WorkbookSku } from "@/lib/workbook-products";

interface WorkbookCheckoutButtonProps {
  sku: WorkbookSku;
  label?: string;
  className?: string;
}

export default function WorkbookCheckoutButton({
  sku,
  label = "Buy Now",
  className = "",
}: WorkbookCheckoutButtonProps) {
  const product = WORKBOOK_PRODUCTS[sku];
  const [status, setStatus] = useState<"idle" | "submitting" | "error">("idle");
  const [quantityInput, setQuantityInput] = useState("1");

  const showQuantity = product.maxUnits > 1;

  const parsedQuantity = Number(quantityInput);
  const quantityValid =
    Number.isInteger(parsedQuantity) &&
    parsedQuantity >= 1 &&
    parsedQuantity <= product.maxUnits;

  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        setStatus("idle");
      }
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  async function handleCheckout() {
    if (status === "submitting") return;
    if (showQuantity && !quantityValid) return;

    setStatus("submitting");

    const body: { sku: WorkbookSku; quantity?: number } = { sku };
    if (showQuantity) {
      body.quantity = parsedQuantity;
    }

    try {
      const response = await fetch("/api/checkout/workbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json();

      if (!response.ok || !data.url) {
        setStatus("error");
        return;
      }

      window.location.href = data.url;
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="flex flex-col items-end gap-2">
      {showQuantity && (
        <label className="flex items-center gap-2 text-sm text-gray-600">
          <span>{product.quantityLabel}</span>
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={product.maxUnits}
            step={1}
            value={quantityInput}
            onChange={(e) => setQuantityInput(e.target.value)}
            aria-label={`Quantity for ${product.name}`}
            className="w-20 rounded-lg border border-gray-300 px-3 py-2 text-sm text-navy placeholder:text-gray-400 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20"
          />
        </label>
      )}
      <button
        type="button"
        onClick={handleCheckout}
        disabled={status === "submitting" || (showQuantity && !quantityValid)}
        className={className}
      >
        {status === "submitting" ? "Processing..." : label}
      </button>
      {status === "error" && (
        <span className="mt-2 block text-sm text-red-600">
          Something went wrong. Please try again.
        </span>
      )}
    </div>
  );
}