import type { KeyMetric } from "@/lib/case-studies-shared";

export type ResultHighlight =
  | { kind: "override"; text: string }
  | { kind: "metric"; value: string; label: string };

/** Hand-written headlines by slug. Takes precedence over the first key metric. */
const HEADLINE_OVERRIDES: Readonly<Record<string, string>> = {};

export function getResultHighlight(
  slug: string,
  metrics: ReadonlyArray<KeyMetric> | null | undefined,
): ResultHighlight | null {
  const override = HEADLINE_OVERRIDES[slug]?.trim();
  if (override) return { kind: "override", text: override };

  const first = metrics?.find(
    (m) => m.value.trim() !== "" && m.label.trim() !== "",
  );
  return first
    ? { kind: "metric", value: first.value.trim(), label: first.label.trim() }
    : null;
}