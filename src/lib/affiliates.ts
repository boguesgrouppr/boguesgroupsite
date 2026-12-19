export const AFFILIATE_QUERY_PARAM = "ref";
export const AFFILIATE_COOKIE = "bg_aff";
export const AFFILIATE_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

const AFFILIATE_PATTERN = /^[A-Za-z0-9]{2,40}$/;

/** Returns an uppercase affiliate code (DOMINIK, BRITTNEYB) or null if the value is invalid. */
export function normalizeAffiliateCode(
  raw: string | null | undefined,
): string | null {
  const value = raw?.trim();
  return value && AFFILIATE_PATTERN.test(value) ? value.toUpperCase() : null;
}